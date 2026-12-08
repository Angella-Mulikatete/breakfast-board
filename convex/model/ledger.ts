// Pure money rules, shared by Convex functions and the UI.
// All amounts are whole Uganda shillings (UGX has no cents in practice).
//
// A person's balance: positive = credit (Emma owes them),
// negative = debt (they owe Emma).

export type Item = { name: string; price: number };

function assertWholeNonNegative(value: number, label: string) {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${label} must be a whole number of shillings, 0 or more`);
  }
}

export function itemsTotal(items: Item[]): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}

/** Trims names, drops blank rows, validates prices. */
export function cleanItems(items: Item[]): Item[] {
  const cleaned = items
    .map((item) => ({ name: item.name.trim(), price: item.price }))
    .filter((item) => item.name.length > 0);
  if (cleaned.length === 0) {
    throw new Error("Add at least one item");
  }
  for (const item of cleaned) {
    assertWholeNonNegative(item.price, `Price for "${item.name}"`);
  }
  return cleaned;
}

/** The cash handed over must be whole shillings and cover the order total. */
export function assertCashCovers(args: { cashGiven: number; total: number }) {
  assertWholeNonNegative(args.cashGiven, "Cash given");
  if (args.cashGiven < args.total) {
    throw new Error(`Cash must cover your total of UGX ${args.total.toLocaleString("en-US")}`);
  }
}

/**
 * What Emma should hand back. Negative means the person still owes money.
 */
export function changeDue(args: {
  cashGiven: number;
  total: number;
  previousBalance: number;
}): number {
  return args.cashGiven + args.previousBalance - args.total;
}

/**
 * The person's balance after delivery: whatever change was due but not
 * handed over carries forward (credit if positive, debt if negative).
 */
export function settle(args: { changeDue: number; changeGiven: number }): number {
  assertWholeNonNegative(args.changeGiven, "Change given");
  if (args.changeGiven > Math.max(args.changeDue, 0)) {
    throw new Error("Can't give more change than is due");
  }
  return args.changeDue - args.changeGiven;
}

/** Reverses a delivery's effect on the balance, keeping any later changes. */
export function undoSettle(args: {
  currentBalance: number;
  previousBalance: number;
  newBalance: number;
}): number {
  return args.currentBalance - (args.newBalance - args.previousBalance);
}

/** Matching key for names: case- and spacing-insensitive. */
export function nameKey(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}
