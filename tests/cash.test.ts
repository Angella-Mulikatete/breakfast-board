import { describe, expect, it } from "vitest";
import { cashError, cashValue, initialCash, quickPicks } from "../lib/cash";

describe("quickPicks", () => {
  it("offers exact and the next three notes above the total, with no pay later", () => {
    expect(quickPicks(6500).map((p) => p.label)).toEqual(["Exact amount", "10,000", "20,000", "50,000"]);
  });

  it("has no exact option before anything is priced", () => {
    expect(quickPicks(0).map((p) => p.label)).toEqual(["5,000", "10,000", "20,000"]);
  });
});

describe("initialCash", () => {
  it("is empty for a new order", () => {
    expect(initialCash(undefined, 0)).toEqual({ pick: null, other: "" });
  });

  it("selects Exact amount when the cash equals the total", () => {
    expect(initialCash(2000, 2000)).toEqual({ pick: "exact", other: "" });
  });

  it("selects a note button that is shown", () => {
    expect(initialCash(10000, 6500)).toEqual({ pick: 10000, other: "" });
  });

  it("uses the typed box for a note that has no button (it doesn't cover the total)", () => {
    expect(initialCash(5000, 6000)).toEqual({ pick: null, other: "5,000" });
  });

  it("uses the typed box for any other amount", () => {
    expect(initialCash(7500, 6000)).toEqual({ pick: null, other: "7,500" });
  });
});

describe("cashValue", () => {
  it("prefers the typed amount, then the pick", () => {
    expect(cashValue({ pick: 10000, other: "3,000" }, 2000)).toBe(3000);
    expect(cashValue({ pick: "exact", other: "" }, 2500)).toBe(2500);
    expect(cashValue({ pick: null, other: "" }, 2500)).toBeNull();
  });
});

describe("cashError", () => {
  it("requires an amount", () => {
    expect(cashError({ pick: null, other: "" }, 2000)).toBe("Enter how much cash you gave Emma.");
  });

  it("rejects an amount that isn't whole shillings", () => {
    expect(cashError({ pick: null, other: "abc" }, 2000)).toBe("Enter the amount in whole shillings.");
  });

  it("rejects cash below the total", () => {
    expect(cashError({ pick: null, other: "1,500" }, 2000)).toBe("Cash must cover your total of UGX 2,000.");
    expect(cashError({ pick: null, other: "0" }, 2000)).toBe("Cash must cover your total of UGX 2,000.");
  });

  it("accepts the exact total or more", () => {
    expect(cashError({ pick: "exact", other: "" }, 2000)).toBeNull();
    expect(cashError({ pick: null, other: "2,000" }, 2000)).toBeNull();
    expect(cashError({ pick: 5000, other: "" }, 2000)).toBeNull();
  });
});
