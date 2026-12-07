// Who gets notified, and what the notification says. Pure functions, no database.
import { formatUGX } from "../../lib/money";
import type { Item } from "./ledger";

/** Everyone who opened /emma and turned notifications on. */
export const EMMA = "emma";

/** The devices of one person, keyed by their normalised name. */
export function personAudience(nameKey: string): string {
  return `person:${nameKey}`;
}

export type Message = { title: string; body: string; url: string };

// ---------- To Emma ----------

export function orderPlaced(o: {
  name: string;
  items: Item[];
  total: number;
  cashGiven: number;
  updated: boolean;
}): Message {
  const paid = o.cashGiven > 0 ? `paid ${formatUGX(o.cashGiven)}` : "paying later";
  return {
    title: `${o.name} ${o.updated ? "changed their order" : "placed an order"}`,
    body: `${o.items.map((i) => i.name).join(", ")} · ${formatUGX(o.total)} · ${paid}`,
    url: "/emma",
  };
}

export function orderCancelled({ name }: { name: string }): Message {
  return { title: `${name} cancelled their order`, body: "It's been taken off today's list.", url: "/emma" };
}

// ---------- To employees ----------

/** "Your change: …" / "You'll owe Emma …" for a change amount (negative = they owe). */
function changeLine(change: number, owes: string, due: string, none: string): string {
  if (change < 0) return `${owes}${formatUGX(-change)}.`;
  if (change === 0) return none;
  return due.replace("{}", formatUGX(change));
}

export function orderBought({ change }: { change: number }): Message {
  return {
    title: "Emma has bought your breakfast",
    body: `It's on the way. ${changeLine(change, "You'll owe Emma ", "Collect {} change when it arrives.", "No change due.")}`,
    url: "/",
  };
}

export function orderDelivered({ changeGiven, newBalance }: { changeGiven: number; newBalance: number }): Message {
  let body = `Emma gave you ${formatUGX(changeGiven)} change.`;
  if (newBalance > 0) body += ` He's keeping ${formatUGX(newBalance)} towards your next order.`;
  if (newBalance < 0) body += ` You owe ${formatUGX(-newBalance)}, added to your next order.`;
  return { title: "Your breakfast has been delivered", body, url: "/" };
}

export function orderEdited({ total, change }: { total: number; change: number }): Message {
  return {
    title: "Emma updated your order",
    body: `New total ${formatUGX(total)}. ${changeLine(change, "You'll owe Emma ", "Your change: {}.", "No change due.")}`,
    url: "/",
  };
}
