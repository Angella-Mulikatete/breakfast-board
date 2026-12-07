import { formatUGX } from "@/lib/money";
import { cn } from "@/lib/utils";

export function Stat({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    // Phones: one row per total (label left, amount right). sm+: three tiles.
    <div
      className={cn(
        "flex items-center justify-between gap-2 rounded-xl border bg-card px-4 py-2.5 shadow-sm sm:block sm:p-3",
        highlight && "border-primary bg-secondary",
      )}
    >
      <p className="text-sm text-muted-foreground sm:text-xs">{label}</p>
      <p className="text-lg font-bold tabular-nums leading-tight sm:mt-1 lg:text-xl">{formatUGX(value)}</p>
    </div>
  );
}
