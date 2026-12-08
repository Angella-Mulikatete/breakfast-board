// Summaries for a person's payment history.

/** What someone spent this month (by order total) and how many orders that was. */
export function monthSummary(orders: { date: string; total: number }[], today: string) {
  const month = today.slice(0, 7);
  const inMonth = orders.filter((o) => o.date.startsWith(month));
  return { spent: inMonth.reduce((sum, o) => sum + o.total, 0), count: inMonth.length };
}
