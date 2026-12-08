"use client";

import { Lock } from "lucide-react";
import type { Doc } from "@/convex/_generated/dataModel";
import { changeDue } from "@/convex/model/ledger";
import { Slip } from "@/components/slip";
import { formatTime } from "@/lib/dates";
import { formatAmount } from "@/lib/money";
import { cn } from "@/lib/utils";
import { GotChange } from "./got-change";
import type { usePush } from "@/lib/use-push";
import { NotifyBanner } from "./notify-banner";
import { HistoryButton } from "./payment-history";
import { Eyebrow, Headline, NotYou, Shell } from "./shell";
import { Steps } from "./steps";
import { Tracker } from "./tracker";

// The big money figure uses a deeper shade of the brand green for contrast.
const DEEP_GREEN = "text-[hsl(125_54%_24%)]";

/** Step 3: Emma has bought the order and is bringing it back. */
export function StatusScreen({
  name,
  today,
  order,
  balance,
  onSignOut,
  push,
}: {
  name: string;
  today: string;
  order: Doc<"orders">;
  balance: number;
  onSignOut: () => void;
  push: ReturnType<typeof usePush>;
}) {
  const due = changeDue({ cashGiven: order.cashGiven, total: order.total, previousBalance: balance });
  const owes = due < 0;

  let eyebrow = "Your change";
  let note = "Collect this from Emma when your breakfast arrives.";
  if (owes) {
    eyebrow = "You'll owe Emma";
    note = "Settle up with Emma, or it's added to your next order.";
  } else if (due === 0) {
    note = "No change due. You paid the exact amount.";
  }

  return (
    <Shell
      step={3}
      topRight={<NotYou name={name} onSignOut={onSignOut} />}
      panel={
        <>
          <p className="text-sm font-medium">Hi {name},</p>
          <Headline className="mt-2">Emma has bought your breakfast.</Headline>
          <p className="mt-3 text-sm text-white/90 sm:text-base lg:mt-5 lg:text-lg">It&apos;s on the way back to the office.</p>
        </>
      }
      steps={
        <Steps
          steps={[
            { label: "Ordered", hint: `Placed ${formatTime(order._creationTime)}` },
            { label: "Bought", hint: order.boughtAt ? `Paid at the shop ${formatTime(order.boughtAt)}` : "Paid at the shop" },
            { label: "Delivered", hint: "On the way" },
          ]}
          current={2}
        />
      }
    >
      <div className="grid items-center gap-10 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <Tracker placedAt={order._creationTime} boughtAt={order.boughtAt} className="mb-8 max-w-md" />
          <Eyebrow>{eyebrow}</Eyebrow>
          <p className={cn("mt-3 flex items-baseline gap-3", owes ? "text-amber-700" : DEEP_GREEN)}>
            <span className="text-2xl font-semibold">UGX</span>
            <span className="text-6xl font-bold tabular-nums tracking-[-0.04em] sm:text-7xl lg:text-8xl">
              {formatAmount(Math.abs(due))}
            </span>
          </p>
          <p className="mt-4 max-w-sm text-base text-muted-foreground">{note}</p>
          {due > 0 && <GotChange orderId={order._id} />}
          <p className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
            <Lock className="size-3.5 shrink-0" aria-hidden /> Locked. Your order has already been paid for.
          </p>
          <NotifyBanner
            push={push}
            layout="stack"
            title="Get notified when Emma delivers your breakfast."
            className="mt-8 max-w-md"
          />
          <HistoryButton name={name} today={today} className="mt-6" />
        </div>
        <div className="max-w-sm rotate-2">
          <Slip
            name={name}
            items={order.items}
            total={order.total}
            cash={order.cashGiven}
            balance={balance}
            stamp="Bought"
            showItemsOnMobile
          />
        </div>
      </div>
    </Shell>
  );
}
