import { describe, expect, it } from "vitest";
import {
  changeDue,
  cleanItems,
  nameKey,
  settle,
  undoSettle,
  itemsTotal,
  assertCashCovers,
} from "../convex/model/ledger";

describe("itemsTotal", () => {
  it("sums item prices", () => {
    expect(
      itemsTotal([
        { name: "2 chapati", price: 2000 },
        { name: "tea", price: 500 },
      ]),
    ).toBe(2500);
  });

  it("is zero for no items", () => {
    expect(itemsTotal([])).toBe(0);
  });
});

describe("cleanItems", () => {
  it("trims names and drops blank rows", () => {
    expect(
      cleanItems([
        { name: "  Rolex ", price: 3000 },
        { name: "   ", price: 0 },
      ]),
    ).toEqual([{ name: "Rolex", price: 3000 }]);
  });

  it("rejects an order with no items", () => {
    expect(() => cleanItems([{ name: " ", price: 0 }])).toThrow(/at least one item/i);
  });

  it("rejects negative or fractional prices", () => {
    expect(() => cleanItems([{ name: "tea", price: -500 }])).toThrow(/price/i);
    expect(() => cleanItems([{ name: "tea", price: 500.5 }])).toThrow(/price/i);
  });
});

describe("changeDue", () => {
  it("is cash minus total with no balance", () => {
    expect(changeDue({ cashGiven: 5000, total: 3500, previousBalance: 0 })).toBe(1500);
  });

  it("adds existing credit", () => {
    expect(changeDue({ cashGiven: 0, total: 2000, previousBalance: 2500 })).toBe(500);
  });

  it("subtracts existing debt", () => {
    expect(changeDue({ cashGiven: 5000, total: 3000, previousBalance: -1000 })).toBe(1000);
  });

  it("is negative when the person underpaid", () => {
    expect(changeDue({ cashGiven: 1000, total: 3000, previousBalance: 0 })).toBe(-2000);
  });
});

describe("settle", () => {
  it("leaves a zero balance when full change is given", () => {
    expect(settle({ changeDue: 1500, changeGiven: 1500 })).toBe(0);
  });

  it("carries un-given change forward as credit", () => {
    expect(settle({ changeDue: 1500, changeGiven: 1000 })).toBe(500);
    expect(settle({ changeDue: 1500, changeGiven: 0 })).toBe(1500);
  });

  it("records underpayment as debt", () => {
    expect(settle({ changeDue: -2000, changeGiven: 0 })).toBe(-2000);
  });

  it("refuses to give more change than is due", () => {
    expect(() => settle({ changeDue: 1500, changeGiven: 2000 })).toThrow(/more change/i);
    expect(() => settle({ changeDue: -2000, changeGiven: 500 })).toThrow(/more change/i);
  });

  it("refuses negative or fractional change", () => {
    expect(() => settle({ changeDue: 1500, changeGiven: -1 })).toThrow();
    expect(() => settle({ changeDue: 1500, changeGiven: 0.5 })).toThrow();
  });
});

describe("undoSettle", () => {
  it("reverses a delivery even after other balance changes", () => {
    // Balance was 0, delivery left 500 credit, then something else added 1000.
    const current = 1500;
    expect(undoSettle({ currentBalance: current, previousBalance: 0, newBalance: 500 })).toBe(1000);
  });
});

describe("nameKey", () => {
  it("ignores case and extra spaces", () => {
    expect(nameKey("  Angella   Nakato ")).toBe("angella nakato");
    expect(nameKey("ANGELLA nakato")).toBe("angella nakato");
  });
});

describe("assertCashCovers", () => {
  it("allows cash equal to or above the total", () => {
    expect(() => assertCashCovers({ cashGiven: 2000, total: 2000 })).not.toThrow();
    expect(() => assertCashCovers({ cashGiven: 5000, total: 2000 })).not.toThrow();
  });

  it("rejects cash below the total", () => {
    expect(() => assertCashCovers({ cashGiven: 1500, total: 2000 })).toThrow("Cash must cover your total of UGX 2,000");
  });

  it("rejects amounts that aren't whole shillings", () => {
    expect(() => assertCashCovers({ cashGiven: 2000.5, total: 2000 })).toThrow("whole number");
  });
});
