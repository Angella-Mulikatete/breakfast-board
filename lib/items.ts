import type { Item } from "@/convex/model/ledger";
import { formatAmountInput, parseUGX } from "./money";

// Converting between the item form's text rows and stored items.

export type ItemRow = { name: string; price: string };

export function rowsFromItems(items: Item[] | undefined): ItemRow[] {
  if (!items?.length) return [{ name: "", price: "" }];
  return items.map((i) => ({ name: i.name, price: formatAmountInput(String(i.price)) }));
}

/** Converts form rows to items. Returns an error message instead if invalid. */
export function itemsFromRows(rows: ItemRow[]): Item[] | string {
  const items: Item[] = [];
  for (const row of rows) {
    const name = row.name.trim();
    if (!name && !row.price.trim()) continue;
    if (!name) return "Every price needs an item name";
    const price = parseUGX(row.price);
    if (price === null) return `Enter a price for "${name}" (whole shillings)`;
    items.push({ name, price });
  }
  if (items.length === 0) return "Add at least one item";
  return items;
}

export function rowsTotal(rows: ItemRow[]): number {
  return rows.reduce((sum, r) => sum + (parseUGX(r.price) ?? 0), 0);
}
