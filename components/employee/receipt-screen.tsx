"use client";

import type { Doc } from "@/convex/_generated/dataModel";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slip } from "@/components/slip";
import { formatTime } from "@/lib/dates";
import { formatAmount } from "@/lib/money";
import { cn } from "@/lib/utils";
import { HistoryList, MonthStats, useHistory } from "./payment-history";
import { Eyebrow, Headline, NotYou, Shell } from "./shell";
import { Steps } from "./steps";

const DEEP_GREEN = "text-[hsl(125_54%_24%)]";

type Delivered = Doc<"orders"> & { delivery: NonNullable<Doc<"orders">["delivery"]> };

/** After delivery: today's receipt, where the person stands with Emma, and their history. */
export function ReceiptScreen({
  name,
  today,
  order,
  balance,
  onSignOut,
  onNewOrder,
}: {
  name: string;
  today: string;
  order: Delivered;
  balance: number;
  onSignOut: () => void;
  onNewOrder: () => void;
}) {
  const history = useHistory(name);
  const { delivery } = order;

  const owes = balance < 0;
  const standing =
    balance > 0
      ? { eyebrow: "Emma is holding", note: "It goes towards your next order." }
      : owes
        ? { eyebrow: "You owe Emma", note: "It's added to your next order, or settle up with Emma." }
        : { eyebrow: "Your balance", note: "All settled. Nothing carried over." };

  const slip = (
    <Slip
      name={name}
      items={order.items}
      total={order.total}
      cash={order.cashGiven}
      balance={delivery.previousBalance}
      stamp="Delivered"
      settled={{ changeGiven: delivery.changeGiven, newBalance: delivery.newBalance }}
      showItemsOnMobile
    />
  );

  return (
    <Shell
      step={3}
      topRight={<NotYou name={name} onSignOut={onSignOut} />}
      panel={
        <>
          <p className="text-sm font-medium">Hi {name},</p>
          <Headline className="mt-2">Enjoy your breakfast.</Headline>
          <p className="mt-3 text-sm text-white/90 sm:text-base">
            Delivered at {formatTime(delivery.at)}. Here&apos;s your receipt.
          </p>
          <div className="mt-8 hidden -rotate-2 lg:block">{slip}</div>
        </>
      }
      steps={
        <Steps
          steps={[
            { label: "Ordered", hint: formatTime(order._creationTime) },
            { label: "Bought", hint: order.boughtAt ? formatTime(order.boughtAt) : "Done" },
            { label: "Delivered", hint: formatTime(delivery.at) },
          ]}
          current={3}
          row
        />
      }
    >
      <div className="w-full max-w-2xl">
        <Button size="lg" onClick={onNewOrder} className="mb-10 w-full px-8 sm:w-auto">
          Place another order <ArrowRight />
        </Button>
        <Eyebrow>{standing.eyebrow}</Eyebrow>
        <p className={cn("mt-2 flex items-baseline gap-3", owes ? "text-amber-700" : DEEP_GREEN)}>
          <span className="text-xl font-semibold">UGX</span>
          <span className="text-6xl font-bold tabular-nums tracking-[-0.04em] sm:text-7xl">
            {formatAmount(Math.abs(balance))}
          </span>
        </p>
        <p className="mt-2 text-base text-muted-foreground">{standing.note}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Change you got today:{" "}
          <span className="font-semibold tabular-nums text-foreground">UGX {formatAmount(delivery.changeGiven)}</span>
        </p>

        {history && (
          <div className="mt-6">
            <MonthStats data={history} today={today} />
          </div>
        )}

        {/* On phones and tablets the receipt sits here; on desktop it's in the green panel. */}
        <div className="mt-8 max-w-sm lg:hidden">{slip}</div>

        <h2 className="mt-10 text-xl font-bold tracking-tight">Payment history</h2>
        <p className="mt-1 text-sm text-muted-foreground">Your recent orders, what you paid and the change you got.</p>
        {history === undefined ? (
          <p className="mt-4 text-sm text-muted-foreground">Loading…</p>
        ) : (
          <HistoryList rows={history?.orders ?? []} className="mt-4" />
        )}
      </div>
    </Shell>
  );
}
