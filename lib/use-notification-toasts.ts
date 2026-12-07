"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "convex/react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import type { Listener } from "./push";

// Look back a little so a client clock running ahead of the server doesn't miss any.
const LOOKBACK_MS = 5 * 60 * 1000;

/** Shows new notifications for a listener as in-app toasts while the page is open. */
export function useNotificationToasts(listener: Listener | null) {
  // Read the clock only in the browser: pages are prerendered, and this value is never rendered.
  const [since] = useState(() => (typeof window === "undefined" ? 0 : Date.now() - LOOKBACK_MS));
  const seen = useRef<Set<string> | null>(null);
  const items = useQuery(api.notifications.since, listener ? { listener, since } : "skip");

  useEffect(() => {
    if (!items) return;
    // The first result is history from before the page opened: mark it seen, don't toast it.
    if (seen.current === null) {
      seen.current = new Set(items.map((n) => n._id));
      return;
    }
    for (const n of [...items].reverse()) {
      if (seen.current.has(n._id)) continue;
      seen.current.add(n._id);
      toast(n.title, { description: n.body });
    }
  }, [items]);
}
