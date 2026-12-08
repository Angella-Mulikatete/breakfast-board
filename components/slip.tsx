import { changeDue, type Item } from "@/convex/model/ledger";
import { formatAmount } from "@/lib/money";
import { cn } from "@/lib/utils";

/** The till-slip order summary: items, total, cash, any carried balance, and the change. */

export function Slip({
  name,
  items,
  total,
  cash,
  balance,
  stamp,
  settled,
  showItemsOnMobile,
}: {
  name: string;
  items: Item[];
  total: number;
  cash: number | null;
  balance: number;
  stamp?: string;
  /** After delivery: what was actually handed back and what's left with Emma. */
  settled?: { changeGiven: number; newBalance: number };
  /** The order form already lists items on phones, so its slip skips them there. */
  showItemsOnMobile?: boolean;
}) {
  const due = cash === null ? null : changeDue({ cashGiven: cash, total, previousBalance: balance });
  const owes = due !== null && due < 0;

  return (
    <div className="[filter:drop-shadow(0_2px_2px_rgb(0_0_0/0.08))_drop-shadow(0_12px_24px_rgb(0_0_0/0.10))]">
      <section
        aria-label="Order slip"
        className="slip-edge relative bg-white px-5 pt-5 font-mono text-sm text-foreground sm:px-6"
      >
        <div className="flex justify-between gap-3 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          <span className="truncate">Order slip · {name}</span>
          <span>UGX</span>
        </div>

        {items.length > 0 && (
          <>
            <Rule />
            <ul className={cn("relative space-y-1.5", !showItemsOnMobile && "hidden lg:block")}>
              {items.map((item, i) => (
                <li key={i} className="flex justify-between gap-3">
                  <span className="min-w-0 break-words">{item.name}</span>
                  <span className="shrink-0 tabular-nums">{formatAmount(item.price)}</span>
                </li>
              ))}
              {stamp && (
                <li
                  aria-hidden
                  className="absolute -top-1 right-[4.5rem] -rotate-[10deg] rounded-md border-2 border-primary/70 bg-transparent px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary/70 mix-blend-multiply"
                >
                  {stamp}
                </li>
              )}
            </ul>
          </>
        )}

        <Rule />
        <dl className="space-y-1.5">
          <SlipLine label="Total" value={formatAmount(total)} strong />
          <SlipLine label="Cash given" value={cash === null ? "—" : formatAmount(cash)} />
          {balance > 0 && <SlipLine label="Kept from before" value={`+${formatAmount(balance)}`} />}
          {balance < 0 && <SlipLine label="Owed from before" value={formatAmount(balance)} warn />}
        </dl>
        <Rule />

        {settled ? (
          <>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">Change you got</span>
              <span className="text-2xl font-semibold tabular-nums text-primary sm:text-3xl">
                {formatAmount(settled.changeGiven)}
              </span>
            </div>
            {settled.newBalance !== 0 && (
              <dl className="mt-1.5">
                {settled.newBalance > 0 ? (
                  <SlipLine label="Kept by Emma" value={formatAmount(settled.newBalance)} />
                ) : (
                  <SlipLine label="You owe Emma" value={formatAmount(-settled.newBalance)} warn />
                )}
              </dl>
            )}
          </>
        ) : (
          <div className="flex items-baseline justify-between gap-3" aria-live="polite">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">
              {owes ? "You'll owe Emma" : "Your change"}
            </span>
            <span
              className={cn(
                "text-2xl font-semibold tabular-nums sm:text-3xl",
                due === null ? "text-muted-foreground" : owes ? "text-amber-700" : "text-primary",
              )}
            >
              {due === null ? "—" : formatAmount(Math.abs(due))}
            </span>
          </div>
        )}
      </section>
    </div>
  );
}

function Rule() {
  return <div className="my-3 border-t border-dashed border-foreground/20" aria-hidden />;
}

function SlipLine({ label, value, strong, warn }: { label: string; value: string; strong?: boolean; warn?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("tabular-nums", strong && "font-semibold", warn && "text-amber-700")}>{value}</dd>
    </div>
  );
}
