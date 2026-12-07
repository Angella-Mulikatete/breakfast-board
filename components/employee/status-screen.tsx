"use client";

import { Lock } from "lucide-react";
import type { Doc } from "@/convex/_generated/dataModel";
import { changeDue } from "@/convex/model/ledger";
import { Slip } from "@/components/slip";
import { formatAmount } from "@/lib/money";
import { cn } from "@/lib/utils";
import { GotChange } from "./got-change";
import type { usePush } from "@/lib/use-push";
import { NotifyBanner } from "./notify-banner";
import { Eyebrow, Headline, NotYou, Shell } from "./shell";
import { Steps } from "./steps";

// The big money figure uses a deeper shade of the brand green for contrast.
const DEEP_GREEN = "text-[hsl(125_54%_24%)]";

/** Step 3: after Emma buys (and later delivers) the order. */

export function StatusScreen({
  name,
  order,
  balance,
  onSignOut,
  push,
}: {
  name: string;
  order: Doc<"orders">;
  balance: number;
  onSignOut: () => void;
  push: ReturnType<typeof usePush>;
}) {
  const delivered = order.status === "delivered" ? order.delivery : undefined;
  const previousBalance = delivered ? delivered.previousBalance : balance;
  const due = changeDue({ cashGiven: order.cashGiven, total: order.total, previousBalance });
  const owes = due < 0;

  let eyebrow = "Your change";
  let amount = due;
  let note = "Collect this from Emma when your breakfast arrives.";
  if (delivered) {
    eyebrow = "Change you got";
    amount = delivered.changeGiven;
    note =
      delivered.newBalance > 0
        ? `Emma is keeping UGX ${formatAmount(delivered.newBalance)} towards your next order.`
        : delivered.newBalance < 0
          ? `You owe Emma UGX ${formatAmount(-delivered.newBalance)}. It's added to your next order.`
          : "All settled. Nothing carried over.";
  } else if (owes) {
    eyebrow = "You'll owe Emma";
    amount = -due;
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
          <Headline className="mt-2">
            {delivered ? "Emma has delivered your breakfast." : "Emma has bought your breakfast."}
          </Headline>
          <p className="mt-3 text-sm text-white/90 sm:text-base lg:mt-5 lg:text-lg">
            {delivered ? "Here's how the money worked out." : "It's on the way back to the office."}
          </p>
        </>
      }
      steps={
        <Steps
          steps={[
            { label: "Ordered", hint: "Emma has your order" },
            { label: "Bought", hint: "Paid for at the shop" },
            { label: "Delivered", hint: delivered ? "Handed over" : "Ready to collect" },
          ]}
          current={delivered ? 3 : 1}
        />
      }
    >
      <div className="grid items-center gap-10 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <Eyebrow>{eyebrow}</Eyebrow>
          <p className={cn("mt-3 flex items-baseline gap-3", owes && !delivered ? "text-amber-700" : DEEP_GREEN)}>
            <span className="text-2xl font-semibold">UGX</span>
            <span className="text-6xl font-bold tabular-nums tracking-[-0.04em] sm:text-7xl lg:text-8xl">
              {formatAmount(amount)}
            </span>
          </p>
          <p className="mt-4 max-w-sm text-base text-muted-foreground">{note}</p>
          {!delivered && due > 0 && <GotChange orderId={order._id} />}
          <p className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
            <Lock className="size-3.5 shrink-0" aria-hidden /> Locked. Your order has already been paid for.
          </p>
          {!delivered && <NotifyBanner
              push={push}
              layout="stack"
              title="Get notified when Emma delivers your breakfast."
              className="mt-8 max-w-md"
            />}
        </div>
        <div className="max-w-sm rotate-2">
          <Slip
            name={name}
            items={order.items}
            total={order.total}
            cash={order.cashGiven}
            balance={previousBalance}
            stamp={delivered ? "Delivered" : "Bought"}
            showItemsOnMobile
          />
        </div>
      </div>
    </Shell>
  );
}
