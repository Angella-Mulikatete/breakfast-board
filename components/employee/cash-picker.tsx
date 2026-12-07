"use client";

import { AmountInput } from "@/components/ui/amount-input";
import { quickPicks, type Cash } from "@/lib/cash";
import { cn } from "@/lib/utils";

export function CashPicker({
  cash,
  total,
  error,
  onChange,
}: {
  cash: Cash;
  total: number;
  error?: string;
  onChange: (cash: Cash) => void;
}) {
  const picks = quickPicks(total);

  return (
    <>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Cash you gave Emma">
        {picks.map((p) => {
          const active = !cash.other && cash.pick === p.value;
          return (
            <button
              key={p.key}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ pick: p.value, other: "" })}
              className={cn(
                "h-11 cursor-pointer rounded-full border px-5 text-sm font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-white text-foreground hover:border-primary/50 hover:bg-secondary",
              )}
            >
              {p.label}
            </button>
          );
        })}
      </div>
      <AmountInput
        aria-label="Other amount in UGX"
        placeholder="Other amount"
        value={cash.other}
        onChange={(v) => onChange({ pick: v ? null : cash.pick, other: v })}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? "cash-error" : undefined}
        className="mt-3 max-w-xs"
      />
      {error && (
        <p id="cash-error" className="mt-2 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </>
  );
}
