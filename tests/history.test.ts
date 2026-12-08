import { describe, expect, it } from "vitest";
import { monthSummary } from "../lib/history";

const order = (date: string, total: number) => ({ date, total });

describe("monthSummary", () => {
  it("sums totals and counts orders in today's month only", () => {
    const orders = [order("2026-12-08", 3500), order("2026-12-01", 2000), order("2026-11-30", 9000)];
    expect(monthSummary(orders, "2026-12-08")).toEqual({ spent: 5500, count: 2 });
  });

  it("is zero with no orders", () => {
    expect(monthSummary([], "2026-12-08")).toEqual({ spent: 0, count: 0 });
  });
});
