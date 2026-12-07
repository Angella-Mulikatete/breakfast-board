const formatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatUGX(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  return `${sign}UGX ${formatter.format(Math.abs(amount))}`;
}

/** An amount without the currency, e.g. "12,500" (for places that label UGX once). */
export function formatAmount(amount: number): string {
  return (amount < 0 ? "-" : "") + formatter.format(Math.abs(amount));
}

/** Reformats an amount field as it's typed: digits only, with thousands separators. */
export function formatAmountInput(input: string): string {
  const digits = input.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  return digits ? formatter.format(Number(digits)) : "";
}

/** Parses what someone typed ("5,000", "10 000"). Null if not a whole amount. */
export function parseUGX(input: string): number | null {
  const cleaned = input.replace(/[\s,]/g, "");
  if (!/^\d+$/.test(cleaned)) return null;
  return Number(cleaned);
}
