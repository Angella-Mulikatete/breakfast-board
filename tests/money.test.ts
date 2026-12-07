import { describe, expect, it } from "vitest";
import { formatAmount, formatAmountInput, formatUGX, parseUGX } from "../lib/money";

describe("formatUGX", () => {
  it("formats whole shillings with separators", () => {
    expect(formatUGX(5000)).toBe("UGX 5,000");
    expect(formatUGX(0)).toBe("UGX 0");
  });

  it("shows a minus sign for negatives", () => {
    expect(formatUGX(-1500)).toBe("-UGX 1,500");
  });
});

describe("parseUGX", () => {
  it("accepts digits with commas or spaces", () => {
    expect(parseUGX("5,000")).toBe(5000);
    expect(parseUGX(" 10 000 ")).toBe(10000);
  });

  it("returns null for empty or invalid input", () => {
    expect(parseUGX("")).toBeNull();
    expect(parseUGX("abc")).toBeNull();
    expect(parseUGX("12.5")).toBeNull();
  });
});

describe("formatAmount", () => {
  it("formats without the currency prefix", () => {
    expect(formatAmount(12500)).toBe("12,500");
    expect(formatAmount(-1500)).toBe("-1,500");
  });
});

describe("formatAmountInput", () => {
  it("adds separators as you type", () => {
    expect(formatAmountInput("2000")).toBe("2,000");
    expect(formatAmountInput("10,0000")).toBe("100,000");
  });

  it("drops anything that isn't a digit and leading zeros", () => {
    expect(formatAmountInput("UGX 5k00")).toBe("500");
    expect(formatAmountInput("007")).toBe("7");
    expect(formatAmountInput("0")).toBe("0");
  });

  it("keeps an empty field empty", () => {
    expect(formatAmountInput("")).toBe("");
    expect(formatAmountInput("abc")).toBe("");
  });

  it("round-trips through parseUGX", () => {
    expect(parseUGX(formatAmountInput("25000"))).toBe(25000);
  });
});
