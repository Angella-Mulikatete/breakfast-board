"use client";

import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { Search } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { formatUGX } from "@/lib/money";
import { cn } from "@/lib/utils";
import { OrderDetails } from "./order-details";
import { OrdersList } from "./orders-list";
import { OrdersTable } from "./orders-table";
import { compare } from "./sort";
import { Stat } from "./stat";
import type { Filter, Mode, Sort } from "./types";

/** One day's orders: totals, search, status tabs, the table/list and the detail sheet. */

export function DayOrders({ day }: { day: string }) {
  const rows = useQuery(api.orders.forDay, { date: day });
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>(null);
  const [open, setOpen] = useState<{ id: Id<"orders">; mode: Mode } | null>(null);

  const visible = useMemo(() => {
    if (!rows) return [];
    const q = query.trim().toLowerCase();
    const filtered = rows.filter(
      (r) =>
        (filter === "all" || r.status === filter) &&
        (!q ||
          r.personName.toLowerCase().includes(q) ||
          r.items.some((item) => item.name.toLowerCase().includes(q))),
    );
    return filtered.sort((a, b) => compare(a, b, sort));
  }, [rows, query, filter, sort]);

  if (rows === undefined) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (rows.length === 0) {
    return <p className="py-10 text-center text-muted-foreground">No orders for this day.</p>;
  }

  const cash = rows.reduce((s, r) => s + r.cashGiven, 0);
  const shop = rows.reduce((s, r) => s + r.total, 0);
  const pending = rows.filter((r) => r.status !== "delivered");
  const changeOut = pending.reduce((s, r) => s + Math.max(r.changeDue, 0), 0);
  const owed = pending.reduce((s, r) => s + Math.max(-r.changeDue, 0), 0);
  const counts = {
    all: rows.length,
    ordered: rows.filter((r) => r.status === "ordered").length,
    bought: rows.filter((r) => r.status === "bought").length,
    delivered: rows.length - pending.length,
  };

  // Look the open order up from live data so the panel updates as Emma acts.
  const openRow = open ? rows.find((r) => r._id === open.id) : undefined;
  const openOrder = (id: Id<"orders">, mode: Mode = "view") => setOpen({ id, mode });

  return (
    <>
      <section aria-label="Totals" className="grid gap-2 sm:grid-cols-3">
        <Stat label="Cash collected" value={cash} />
        <Stat label="To spend" value={shop} highlight />
        <Stat label="Change to give" value={changeOut} />
      </section>
      {owed > 0 && <p className="text-sm text-amber-700">People owe you {formatUGX(owed)} in total.</p>}

      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search name or item…"
            aria-label="Search orders"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div role="tablist" aria-label="Filter by status" className="flex gap-1 overflow-x-auto">
          {(
            [
              ["all", "All"],
              ["ordered", "To buy"],
              ["bought", "Bought"],
              ["delivered", "Delivered"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              role="tab"
              aria-selected={filter === value}
              onClick={() => setFilter(value)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                filter === value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:bg-muted",
              )}
            >
              {label}
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs tabular-nums",
                  filter === value ? "bg-white/20" : "bg-muted",
                )}
              >
                {counts[value]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">No orders match.</p>
      ) : (
        <>
          <OrdersTable rows={visible} sort={sort} onSort={setSort} onOpen={openOrder} />
          <OrdersList rows={visible} onOpen={openOrder} />
        </>
      )}

      <Sheet open={!!openRow} onOpenChange={(o) => !o && setOpen(null)}>
        {openRow && open && (
          <SheetContent aria-describedby={undefined}>
            <OrderDetails
              key={`${openRow._id}-${open.mode}`}
              row={openRow}
              initialMode={open.mode}
            />
          </SheetContent>
        )}
      </Sheet>
    </>
  );
}
