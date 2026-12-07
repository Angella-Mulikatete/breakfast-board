"use client";

import { ChevronRight } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";
import { formatTime } from "@/lib/dates";
import { formatUGX } from "@/lib/money";
import { cn } from "@/lib/utils";
import { Change, itemSummary, RowAction, StatusBadge } from "./order-bits";
import type { Mode, Row } from "./types";

/** Compact two-line rows for phones (below md). */

export function OrdersList({ rows, onOpen }: { rows: Row[]; onOpen: (id: Id<"orders">, mode?: Mode) => void }) {
  return (
    <ul className="divide-y overflow-clip rounded-xl border bg-card shadow-sm md:hidden">
      {rows.map((row) => (
        <li key={row._id} className={cn("flex items-center gap-2 px-3 py-2.5", row.status === "delivered" && "opacity-70")}>
          <button
            onClick={() => onOpen(row._id)}
            className="min-w-0 flex-1 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`View ${row.personName}'s order`}
          >
            <p className="flex items-baseline gap-1.5">
              <span className="truncate font-semibold">{row.personName}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{formatTime(row._creationTime)}</span>
            </p>
            <p className="truncate text-sm text-muted-foreground">{itemSummary(row)}</p>
            <p className="flex flex-wrap gap-x-3 text-sm">
              <span className="tabular-nums">
                <span className="text-muted-foreground">Paid </span>
                {formatUGX(row.cashGiven)}
              </span>
              <Change row={row} label />
            </p>
          </button>
          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <StatusBadge status={row.status} />
            <RowAction row={row} onDeliver={() => onOpen(row._id, "deliver")} compact />
          </div>
          <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        </li>
      ))}
    </ul>
  );
}
