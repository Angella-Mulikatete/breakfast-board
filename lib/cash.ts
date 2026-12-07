// The "cash you gave Emma" choice: a quick-pick button or a typed amount, never both.
import { formatAmount, formatAmountInput, parseUGX } from "./money";

// Uganda's commonly carried notes, for the quick-pick buttons.
const NOTES = [5000, 10000, 20000, 50000];

export type Pick = "exact" | number;
export type Cash = { pick: Pick | null; other: string };

/** The buttons shown for a total: exact amount, the next three notes above it, then pay later. */
export function quickPicks(total: number): { key: string; label: string; value: Pick }[] {
  return [
    ...(total > 0 ? [{ key: "exact", label: "Exact amount", value: "exact" as const }] : []),
    ...NOTES.filter((n) => n > total)
      .slice(0, 3)
      .map((n) => ({ key: String(n), label: formatAmount(n), value: n })),
    { key: "later", label: "Pay later", value: 0 },
  ];
}

/** Starting state for a saved order: the matching visible button, else the typed amount. */
export function initialCash(cashGiven: number | undefined, total: number): Cash {
  if (cashGiven === undefined) return { pick: null, other: "" };
  const match = quickPicks(total).find((p) => (p.value === "exact" ? total : p.value) === cashGiven);
  if (match) return { pick: match.value, other: "" };
  return { pick: null, other: formatAmountInput(String(cashGiven)) };
}

/** The amount chosen, or null if nothing (valid) is chosen yet. */
export function cashValue({ pick, other }: Cash, total: number): number | null {
  if (other) return parseUGX(other);
  return pick === "exact" ? total : pick;
}
