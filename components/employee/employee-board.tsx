"use client";

import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatShortDate } from "@/lib/dates";
import { useStoredName, useToday } from "@/lib/hooks";
import type { Listener } from "@/lib/push";
import { useNotificationToasts } from "@/lib/use-notification-toasts";
import { usePush } from "@/lib/use-push";
import { NameScreen } from "./name-screen";
import { OrderScreen } from "./order-screen";
import { Greeting, Shell } from "./shell";
import { ReceiptScreen } from "./receipt-screen";
import { StatusScreen } from "./status-screen";

export function EmployeeBoard() {
  const today = useToday();
  const [name, setName] = useStoredName();
  const data = useQuery(api.orders.mine, name && today ? { name, date: today } : "skip");
  const listener = useMemo<Listener | null>(() => (name ? { kind: "person", name } : null), [name]);
  const push = usePush(listener);
  // The delivered order whose receipt is open, if any. Otherwise a delivered order
  // sends the person back to a fresh order form.
  const [receiptFor, setReceiptFor] = useState<string | null>(null);
  useNotificationToasts(listener);

  if (today === null || name === null) return null;
  // Stop this device getting the old name's notifications; keep the opt-in for the next name.
  const signOut = () => {
    if (push.state === "on") push.disable({ keepRole: true }).catch(() => {});
    setName("");
  };

  if (!name) {
    return <NameScreen today={today} onSave={(n, remember) => setName(n, { remember })} />;
  }
  if (data === undefined) {
    return (
      <Shell step={2} topRight={formatShortDate(today)} panel={<Greeting name={name} onSignOut={signOut} />}>
        <p className="text-sm text-muted-foreground">Loading your order…</p>
      </Shell>
    );
  }
  const order = data?.order ?? null;
  const lastDelivered = data?.lastDelivered ?? null;
  const balance = data?.balance ?? 0;
  if (!order && lastDelivered?.delivery && receiptFor === lastDelivered._id) {
    return (
      <ReceiptScreen
        name={name}
        today={today}
        order={{ ...lastDelivered, delivery: lastDelivered.delivery }}
        balance={balance}
        onSignOut={signOut}
        onNewOrder={() => setReceiptFor(null)}
      />
    );
  }
  if (order && order.status !== "ordered") {
    return <StatusScreen name={name} today={today} order={order} balance={balance} onSignOut={signOut} push={push} />;
  }
  return (
    <OrderScreen
      key={order?._id ?? `new-${lastDelivered?._id ?? ""}`}
      name={name}
      today={today}
      order={order}
      lastDelivered={lastDelivered}
      onSeeReceipt={() => lastDelivered && setReceiptFor(lastDelivered._id)}
      balance={balance}
      onSignOut={signOut}
      push={push}
    />
  );
}
