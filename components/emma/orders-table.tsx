"use client";

import { ArrowDown, ArrowUp, Eye } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { formatTime } from "@/lib/dates";
import { formatUGX } from "@/lib/money";
import { cn } from "@/lib/utils";
import { Change, itemSummary, RowAction, StatusBadge } from "./order-bits";
import type { Mode, Row, Sort, SortKey } from "./types";

/** Desktop/tablet table (md and up). */

export function OrdersTable({
  rows,
  sort,
  onSort,
  onOpen,
}: {
  rows: Row[];
  sort: Sort;
  onSort: (s: Sort) => void;
  onOpen: (id: Id<"orders">, mode?: Mode) => void;
}) {
  // asc → desc → back to the default (status, then name).
  const cycle = (key: SortKey) => {
    if (sort?.key !== key) return onSort({ key, dir: "asc" });
    if (sort.dir === "asc") return onSort({ key, dir: "desc" });
    onSort(null);
  };

  return (
    // overflow-clip (not hidden) keeps the sticky header working.
    <div className="hidden overflow-clip rounded-xl border bg-card shadow-sm md:block">
      <table className="w-full text-sm">
        <thead className="sticky top-0 z-10 bg-muted/95 text-left text-xs uppercase tracking-wide text-muted-foreground backdrop-blur">
          <tr>
            <SortHeader label="Name" k="name" sort={sort} onClick={cycle} />
            <th className="hidden px-3 py-2.5 font-medium lg:table-cell">Items</th>
            <SortHeader label="Total" k="total" sort={sort} onClick={cycle} numeric />
            <SortHeader label="Cash" k="cash" sort={sort} onClick={cycle} numeric />
            <SortHeader label="Change" k="change" sort={sort} onClick={cycle} numeric />
            <th className="px-3 py-2.5 font-medium">Status</th>
            <th className="px-3 py-2.5">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row) => (
            <tr key={row._id} className={cn("hover:bg-muted/40", row.status === "delivered" && "text-muted-foreground")}>
              <td className="max-w-[12rem] px-3 py-2.5 lg:max-w-none">
                <p className="font-semibold text-foreground">{row.personName}</p>
                <p className="text-xs text-muted-foreground">{formatTime(row._creationTime)}</p>
                {/* Items get their own column from lg; below that they sit under the name. */}
                <p className="truncate text-xs text-muted-foreground lg:hidden" title={itemSummary(row)}>
                  {itemSummary(row)}
                </p>
              </td>
              <td className="hidden max-w-[16rem] px-3 py-2.5 lg:table-cell">
                <p className="truncate" title={itemSummary(row)}>
                  {itemSummary(row)}
                </p>
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums">{formatUGX(row.total)}</td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums">{formatUGX(row.cashGiven)}</td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right">
                <Change row={row} />
              </td>
              <td className="px-3 py-2.5">
                <StatusBadge status={row.status} />
              </td>
              <td className="px-3 py-2.5">
                <div className="flex items-center justify-end gap-2">
                  <RowAction row={row} onDeliver={() => onOpen(row._id, "deliver")} />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onOpen(row._id)}
                    aria-label={`View ${row.personName}'s order`}
                  >
                    <Eye /> <span className="hidden lg:inline">View</span>
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SortHeader({
  label,
  k,
  sort,
  onClick,
  numeric,
}: {
  label: string;
  k: SortKey;
  sort: Sort;
  onClick: (k: SortKey) => void;
  numeric?: boolean;
}) {
  const active = sort?.key === k;
  return (
    <th
      className={cn("px-3 py-2.5 font-medium", numeric && "text-right")}
      aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
    >
      <button
        onClick={() => onClick(k)}
        className={cn(
          "inline-flex items-center gap-1 uppercase hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          active && "text-foreground",
        )}
      >
        {label}
        {active && (sort.dir === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
      </button>
    </th>
  );
}
