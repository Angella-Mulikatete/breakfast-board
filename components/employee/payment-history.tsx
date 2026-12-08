"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { History } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { formatShortDate } from "@/lib/dates";
import { monthSummary } from "@/lib/history";
import { formatAmount } from "@/lib/money";
import { cn } from "@/lib/utils";

export type HistoryData = NonNullable<FunctionReturnType<typeof api.orders.history>>;
type Row = HistoryData["orders"][number];

const STATUS: Record<Row["status"], string> = { ordered: "Ordered", bought: "Bought", delivered: "Delivered" };

/** What was left with Emma after an order, in words. */
function carried(newBalance: number | undefined) {
  if (newBalance === undefined || newBalance === 0) return null;
  return newBalance > 0
    ? { text: `UGX ${formatAmount(newBalance)} kept by Emma`, owe: false }
    : { text: `You owed UGX ${formatAmount(-newBalance)}`, owe: true };
}

export function useHistory(name: string) {
  return useQuery(api.orders.history, { name });
}

/** Spent this month and number of orders: two small figures. */
export function MonthStats({ data, today }: { data: HistoryData; today: string }) {
  const { spent, count } = monthSummary(data.orders, today);
  const month = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" }).format(new Date(`${today}T00:00:00Z`));
  return (
    <dl className="grid grid-cols-2 gap-3">
      <Figure label={`Spent in ${month}`} value={`UGX ${formatAmount(spent)}`} />
      <Figure label="Orders this month" value={String(count)} />
    </dl>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-white px-4 py-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-lg font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

/** Past orders, newest first: date, items, what was paid and the change. */
export function HistoryList({ rows, className }: { rows: Row[]; className?: string }) {
  if (rows.length === 0) {
    return <p className={cn("text-sm text-muted-foreground", className)}>No orders yet. Your first one will show up here.</p>;
  }
  return (
    <ul className={cn("divide-y rounded-xl border bg-white", className)}>
      {rows.map((o) => {
        const carry = carried(o.newBalance);
        return (
          <li key={o._id} className="px-4 py-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-semibold">{formatShortDate(o.date)}</span>
              <span className="text-sm font-semibold tabular-nums">UGX {formatAmount(o.total)}</span>
            </div>
            <div className="mt-0.5 flex items-baseline justify-between gap-3 text-xs text-muted-foreground">
              <span className="min-w-0 truncate">{o.items.map((i) => i.name).join(", ")}</span>
              <span className="shrink-0 tabular-nums">Paid {formatAmount(o.cashGiven)}</span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              {o.status === "delivered" ? (
                <span className="text-muted-foreground">
                  Change got <span className="font-medium tabular-nums text-foreground">{formatAmount(o.changeGiven ?? 0)}</span>
                </span>
              ) : (
                <span className="rounded-full bg-secondary px-2 py-0.5 font-medium text-primary">{STATUS[o.status]}</span>
              )}
              {carry && <span className={carry.owe ? "text-amber-700" : "text-primary"}>{carry.text}</span>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** A link that opens the payment history in a side sheet (bottom sheet on phones). */
export function HistoryButton({ name, today, className }: { name: string; today: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const data = useQuery(api.orders.history, open ? { name } : "skip");
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
      >
        <History className="size-4" aria-hidden /> Payment history
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="sm:max-w-lg">
          <div className="border-b px-5 py-4 pr-14">
            <SheetTitle className="text-lg font-bold">Payment history</SheetTitle>
            <SheetDescription className="text-sm text-muted-foreground">
              Your orders, what you paid and the change you got.
            </SheetDescription>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto bg-muted/40 px-5 py-4">
            {data === undefined ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : data === null ? (
              <HistoryList rows={[]} />
            ) : (
              <>
                <BalanceLine balance={data.balance} />
                <MonthStats data={data} today={today} />
                <HistoryList rows={data.orders} />
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

/** The person's running balance with Emma, in one line. */
export function BalanceLine({ balance }: { balance: number }) {
  const text =
    balance > 0
      ? `Emma is holding UGX ${formatAmount(balance)} for you.`
      : balance < 0
        ? `You owe Emma UGX ${formatAmount(-balance)}.`
        : "You and Emma are all settled.";
  return <p className={cn("text-sm font-medium", balance < 0 ? "text-amber-700" : "text-foreground")}>{text}</p>;
}
