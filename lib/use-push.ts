"use client";

import { useCallback, useEffect, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { createSubscription, existingSubscription, pushSupport, toStored, type Listener } from "./push";

export type PushState = "loading" | "unsupported" | "needs-install" | "denied" | "off" | "on" | "busy";

// Set when someone taps "Turn on" for a role (Emma / employee) on this device. Only then
// is an existing browser subscription saved automatically, so an employee who merely
// opens /emma doesn't start getting Emma's alerts.
const optedIn = (l: Listener) => `breakfast-board:push:${l.kind}`;

/**
 * Push notifications for one listener on this device.
 * Once turned on for a role, the subscription is re-saved automatically for that
 * role's listener, e.g. after "Not you?" and a new name.
 */
export function usePush(listener: Listener | null) {
  const subscribe = useMutation(api.notifications.subscribe);
  const unsubscribe = useMutation(api.notifications.unsubscribe);
  const [state, setState] = useState<PushState>("loading");
  const key = listener ? JSON.stringify(listener) : null;

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    const set = (s: PushState) => !cancelled && setState(s);
    (async () => {
      const support = pushSupport();
      if (support !== "ok") return set(support);
      if (Notification.permission === "denied") return set("denied");
      const l: Listener = JSON.parse(key);
      const sub =
        Notification.permission === "granted" && localStorage.getItem(optedIn(l)) ? await existingSubscription() : null;
      if (!sub) return set("off");
      await subscribe({ listener: l, subscription: toStored(sub) });
      set("on");
    })().catch(() => set("off"));
    return () => {
      cancelled = true;
    };
  }, [key, subscribe]);

  const enable = useCallback(async () => {
    if (!listener) return;
    setState("busy");
    try {
      const sub = await createSubscription();
      if (!sub) return setState(Notification.permission === "denied" ? "denied" : "off");
      await subscribe({ listener, subscription: toStored(sub) });
      localStorage.setItem(optedIn(listener), "1");
      setState("on");
    } catch (err) {
      setState("off");
      throw err;
    }
  }, [listener, subscribe]);

  /**
   * Stops this listener's notifications here; the browser subscription stays for other roles.
   * keepRole: true (used by "Not you?") keeps the opt-in so the next name is subscribed.
   */
  const disable = useCallback(
    async ({ keepRole = false }: { keepRole?: boolean } = {}) => {
      if (!listener) return;
      const sub = await existingSubscription();
      if (sub) await unsubscribe({ listener, endpoint: sub.endpoint });
      if (!keepRole) localStorage.removeItem(optedIn(listener));
      setState("off");
    },
    [listener, unsubscribe],
  );

  return { state, enable, disable };
}
