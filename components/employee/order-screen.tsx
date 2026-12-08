"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import type { Item } from "@/convex/model/ledger";
import { Button } from "@/components/ui/button";
import { ItemsEditor } from "@/components/items-editor";
import { Slip } from "@/components/slip";
import { formatShortDate } from "@/lib/dates";
import { itemsFromRows, rowsFromItems, rowsTotal } from "@/lib/items";
import { formatAmount, parseUGX } from "@/lib/money";
import { errorMessage } from "@/lib/utils";
import { cashError, cashValue, initialCash } from "@/lib/cash";
import { CashPicker } from "./cash-picker";
import type { usePush } from "@/lib/use-push";
import { NotifyBanner } from "./notify-banner";
import { HistoryButton } from "./payment-history";
import { Eyebrow, Greeting, Shell } from "./shell";
import { Steps } from "./steps";
import { Tracker } from "./tracker";
import { DeliveredCard } from "./delivered-card";

type Errors = { items?: string; cash?: string; form?: string };

/** Step 2: what you want and what you paid. */
export function OrderScreen({
  name,
  today,
  order,
  lastDelivered,
  onSeeReceipt,
  balance,
  onSignOut,
  push,
}: {
  name: string;
  today: string;
  order: Doc<"orders"> | null;
  lastDelivered: Doc<"orders"> | null;
  onSeeReceipt: () => void;
  balance: number;
  onSignOut: () => void;
  push: ReturnType<typeof usePush>;
}) {
  const place = useMutation(api.orders.place);
  const cancel = useMutation(api.orders.cancel);
  const [rows, setRows] = useState(() => rowsFromItems(order?.items));
  const [cash, setCash] = useState(() => initialCash(order?.cashGiven, order?.total ?? 0));
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const total = rowsTotal(rows);
  const paid = cashValue(cash, total);
  const filled: Item[] = rows
    .filter((r) => r.name.trim())
    .map((r) => ({ name: r.name.trim(), price: parseUGX(r.price) ?? 0 }));

  const touch = () => setSaved(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    const items = itemsFromRows(rows);
    const next: Errors = {};
    if (typeof items === "string") next.items = items;
    const cashProblem = cashError(cash, total);
    if (cashProblem) next.cash = cashProblem;
    setErrors(next);
    if (typeof items === "string" || cashProblem || paid === null) return;

    setSaving(true);
    try {
      await place({ name, items, cashGiven: paid });
      setSaved(true);
    } catch (err) {
      setErrors({ form: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  const slip = <Slip name={name} items={filled} total={total} cash={paid} balance={balance} />;

  return (
    <Shell
      step={2}
      topRight={formatShortDate(today)}
      panel={
        <>
          <Greeting name={name} onSignOut={onSignOut} />
          <div className="mt-8 hidden -rotate-2 lg:block">{slip}</div>
        </>
      }
      steps={<Steps steps={[{ label: "Name" }, { label: "Order and pay" }, { label: "Track" }]} current={1} row />}
    >
      <form onSubmit={submit} noValidate className="w-full max-w-2xl">
        {order && <Tracker placedAt={order._creationTime} className="mb-8" />}
        {!order && lastDelivered && <DeliveredCard order={lastDelivered} onSeeReceipt={onSeeReceipt} />}
        <Eyebrow>Step 2 of 3</Eyebrow>
        <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          {order ? "Your order" : lastDelivered ? "Want anything else?" : "What would you like?"}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Add each item with its price at the shop.</p>

        <div className="mt-6">
          <ItemsEditor
            rows={rows}
            onChange={(r) => {
              setRows(r);
              touch();
            }}
            showTotal={false}
            showLabels
            invalid={!!errors.items}
          />
          {errors.items && <p className="mt-2 text-sm font-medium text-destructive">{errors.items}</p>}
        </div>

        <h3 className="mt-10 text-xl font-bold tracking-tight sm:text-2xl">Cash you gave Emma</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {total > 0 ? `At least your total of UGX ${formatAmount(total)}. ` : "Required. "}
          Your change updates on the slip as you go.
        </p>
        <CashPicker
          cash={cash}
          total={total}
          error={errors.cash}
          onChange={(c) => {
            setCash(c);
            touch();
          }}
        />

        {/* On phones and tablets the slip sits here; on desktop it's in the green panel. */}
        <div className="mt-8 lg:hidden">{slip}</div>

        <div className="mt-8 border-t pt-6">
          {errors.form && <p className="mb-3 text-sm font-medium text-destructive">{errors.form}</p>}
          {saved && (
            <p role="status" className="mb-3 flex items-center gap-1.5 text-sm font-medium text-primary">
              <CheckCircle2 className="size-4" /> Saved. Emma can see your order.
            </p>
          )}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <Button type="submit" size="lg" disabled={saving} className="w-full px-8 sm:w-auto">
              {saving ? "Saving…" : order ? "Update order" : "Place order"} <ArrowRight />
            </Button>
            <p className="text-sm text-muted-foreground">You can edit your order until Emma buys it.</p>
            {order && (
              <button
                type="button"
                disabled={saving}
                className="cursor-pointer text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-destructive sm:ml-auto"
                onClick={async () => {
                  if (!confirm("Cancel today's order?")) return;
                  try {
                    await cancel({ orderId: order._id });
                  } catch (err) {
                    setErrors({ form: errorMessage(err) });
                  }
                }}
              >
                Cancel order
              </button>
            )}
          </div>
          {order && <NotifyBanner push={push} className="mt-6" />}
          <HistoryButton name={name} today={today} className="mt-6" />
        </div>
      </form>
    </Shell>
  );
}
