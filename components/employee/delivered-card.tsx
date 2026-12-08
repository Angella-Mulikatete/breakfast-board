import { CheckCircle2 } from "lucide-react";
import type { Doc } from "@/convex/_generated/dataModel";
import { formatTime } from "@/lib/dates";
import { formatAmount } from "@/lib/money";

/** Above a fresh order form: the order just delivered, with a link to its receipt. */
export function DeliveredCard({ order, onSeeReceipt }: { order: Doc<"orders">; onSeeReceipt: () => void }) {
  const d = order.delivery;
  if (!d) return null;
  const carried =
    d.newBalance > 0
      ? `Emma is holding UGX ${formatAmount(d.newBalance)} for you.`
      : d.newBalance < 0
        ? `You owe Emma UGX ${formatAmount(-d.newBalance)}.`
        : "All settled.";
  return (
    <section className="mb-8 flex items-start gap-3 rounded-xl border border-primary/25 bg-secondary/60 p-4">
      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-semibold">Your last order was delivered at {formatTime(d.at)}.</p>
        <p className="mt-0.5 text-muted-foreground">
          You got UGX {formatAmount(d.changeGiven)} change. {carried}
        </p>
      </div>
      <button
        type="button"
        onClick={onSeeReceipt}
        className="shrink-0 cursor-pointer rounded text-sm font-semibold text-primary underline underline-offset-4 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        See receipt
      </button>
    </section>
  );
}
