"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { HandCoins, ShoppingBag } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatUGX } from "@/lib/money";
import { cn, errorMessage } from "@/lib/utils";
import type { Row, Status } from "./types";

// Small pieces shared by the table, the phone list and the detail sheet.

export function itemSummary(row: Row) {
  return row.items.map((i) => i.name).join(", ");
}

export function Change({ row, label }: { row: Row; label?: boolean }) {
  const owes = row.changeDue < 0;
  return (
    <span className={cn("font-semibold tabular-nums", owes ? "text-amber-700" : "text-primary")}>
      {label && <span className="font-normal text-muted-foreground">{owes ? "Owes " : "Change "}</span>}
      {!label && owes && "owes "}
      {formatUGX(Math.abs(row.changeDue))}
    </span>
  );
}

export function StatusBadge({ status }: { status: Status }) {
  if (status === "delivered") return <Badge>Delivered</Badge>;
  if (status === "bought") return <Badge variant="secondary">Bought</Badge>;
  return <Badge variant="muted">To buy</Badge>;
}

/** The next step for an order, one tap from the list. */
export function RowAction({ row, onDeliver, compact }: { row: Row; onDeliver: () => void; compact?: boolean }) {
  const setBought = useMutation(api.orders.setBought);
  const [busy, setBusy] = useState(false);

  if (row.status === "ordered") {
    return (
      <Button
        size="sm"
        disabled={busy}
        className={cn(compact && "h-8")}
        onClick={async () => {
          setBusy(true);
          try {
            await setBought({ orderId: row._id, bought: true });
          } catch (err) {
            alert(errorMessage(err));
          } finally {
            setBusy(false);
          }
        }}
      >
        <ShoppingBag /> Mark bought
      </Button>
    );
  }
  if (row.status === "bought") {
    return (
      <Button size="sm" className={cn(compact && "h-8")} onClick={onDeliver}>
        <HandCoins /> Deliver
      </Button>
    );
  }
  return null;
}
