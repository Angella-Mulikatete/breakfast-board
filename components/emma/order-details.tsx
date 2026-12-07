"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { HandCoins, Lock, Pencil, ShoppingBag, Undo2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { formatTime } from "@/lib/dates";
import { formatUGX } from "@/lib/money";
import { cn, errorMessage } from "@/lib/utils";
import { DeliverPanel } from "./deliver-panel";
import { EditItems } from "./edit-items";
import { StatusBadge } from "./order-bits";
import type { Mode, Row } from "./types";

/** Everything about one order, shown in the side/bottom sheet. */

export function OrderDetails({ row, initialMode }: { row: Row; initialMode: Mode }) {
  const setBought = useMutation(api.orders.setBought);
  const undoDeliver = useMutation(api.orders.undoDeliver);
  const [mode, setMode] = useState<Mode>(initialMode);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<unknown>) => {
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const isDelivered = row.status === "delivered";
  const canEdit = row.status === "ordered";
  // If the status changes under an open editor/deliver panel, drop back to view.
  const effectiveMode =
    (mode === "edit" && !canEdit) || (mode === "deliver" && row.status !== "bought") ? "view" : mode;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b px-4 pb-4 pr-14 pt-5 sm:px-5">
        <div className="flex items-center gap-2">
          <SheetTitle className="text-xl font-bold">{row.personName}</SheetTitle>
          <StatusBadge status={row.status} />
        </div>
        <SheetDescription className="text-xs text-muted-foreground">
          Ordered {formatTime(row._creationTime)}
          {row.boughtAt && <> · bought {formatTime(row.boughtAt)}</>}
        </SheetDescription>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
        {effectiveMode === "edit" ? (
          <EditItems row={row} onDone={() => setMode("view")} />
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Items</h3>
              {canEdit ? (
                <Button size="sm" variant="ghost" onClick={() => setMode("edit")}>
                  <Pencil /> Edit prices
                </Button>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Lock className="size-3" /> Locked once bought
                </span>
              )}
            </div>
            <ul className="space-y-1 text-sm">
              {row.items.map((item, i) => (
                <li key={i} className="flex justify-between gap-2">
                  <span>{item.name}</span>
                  <span className="tabular-nums">{formatUGX(item.price)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <dl className="grid grid-cols-2 gap-x-4 gap-y-1 border-t pt-3 text-sm">
          <dt className="text-muted-foreground">Total</dt>
          <dd className="text-right font-medium tabular-nums">{formatUGX(row.total)}</dd>
          <dt className="text-muted-foreground">Cash received</dt>
          <dd className="text-right tabular-nums">{formatUGX(row.cashGiven)}</dd>
          {row.previousBalance !== 0 && (
            <>
              <dt className="text-muted-foreground">{row.previousBalance > 0 ? "You're holding" : "They owed"}</dt>
              <dd className="text-right tabular-nums">{formatUGX(Math.abs(row.previousBalance))}</dd>
            </>
          )}
          <dt className="font-semibold">{row.changeDue >= 0 ? "Change owed" : "They still owe"}</dt>
          <dd
            className={cn(
              "text-right text-lg font-bold tabular-nums",
              row.changeDue >= 0 ? "text-primary" : "text-amber-700",
            )}
          >
            {formatUGX(Math.abs(row.changeDue))}
          </dd>
        </dl>

        {row.delivery && (
          <p className="rounded-md bg-muted px-3 py-2 text-sm">
            Gave {formatUGX(row.delivery.changeGiven)} at {formatTime(row.delivery.at)}.
            {row.delivery.newBalance > 0 && <> Holding {formatUGX(row.delivery.newBalance)} for next time.</>}
            {row.delivery.newBalance < 0 && <> They owe {formatUGX(-row.delivery.newBalance)}.</>}
          </p>
        )}

        {effectiveMode === "deliver" && (
          <DeliverPanel row={row} onDone={() => setMode("view")} />
        )}

        {error && <p className="text-sm font-medium text-destructive">{error}</p>}
      </div>

      {effectiveMode === "view" && (
        <div className="flex flex-wrap gap-2 border-t px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-5">
          {row.status === "ordered" && (
            <Button className="flex-1" onClick={() => run(() => setBought({ orderId: row._id, bought: true }))}>
              <ShoppingBag /> Mark bought
            </Button>
          )}
          {row.status === "bought" && (
            <>
              <Button className="flex-1" onClick={() => setMode("deliver")}>
                <HandCoins /> Deliver
              </Button>
              <Button variant="outline" onClick={() => run(() => setBought({ orderId: row._id, bought: false }))}>
                Not bought
              </Button>
            </>
          )}
          {isDelivered && (
            <Button
              variant="ghost"
              onClick={() => {
                if (confirm(`Undo delivery for ${row.personName}? Their balance goes back.`)) {
                  run(() => undoDeliver({ orderId: row._id }));
                }
              }}
            >
              <Undo2 /> Undo delivery
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
