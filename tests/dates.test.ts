import { describe, expect, it } from "vitest";
import { kampalaDate, formatLongDate, shiftDate, formatShortDate, greeting } from "../lib/dates";

describe("kampalaDate", () => {
  it("uses East Africa Time (UTC+3)", () => {
    // 22:30 UTC on 6 Dec is 01:30 on 7 Dec in Kampala.
    expect(kampalaDate(Date.UTC(2026, 11, 6, 22, 30))).toBe("2026-12-07");
    // 20:59 UTC on 6 Dec is still 23:59 on 6 Dec in Kampala.
    expect(kampalaDate(Date.UTC(2026, 11, 6, 20, 59))).toBe("2026-12-06");
  });
});

describe("formatLongDate", () => {
  it("formats a day key for display", () => {
    expect(formatLongDate("2026-12-07")).toBe("Monday, 7 December 2026");
  });
});

describe("shiftDate", () => {
  it("moves across month boundaries", () => {
    expect(shiftDate("2026-12-01", -1)).toBe("2026-11-30");
    expect(shiftDate("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("formatShortDate", () => {
  it("formats a day key compactly", () => {
    expect(formatShortDate("2026-12-07")).toBe("Mon, 7 Dec 2026");
  });
});

describe("greeting", () => {
  // 2026-12-07 in UTC; Kampala is UTC+3.
  const at = (eatHour: number) => Date.UTC(2026, 11, 7, eatHour - 3, 30);

  it("follows Kampala time", () => {
    expect(greeting(at(5))).toBe("Good morning");
    expect(greeting(at(11))).toBe("Good morning");
    expect(greeting(at(12))).toBe("Good afternoon");
    expect(greeting(at(16))).toBe("Good afternoon");
    expect(greeting(at(17))).toBe("Good evening");
  });
});
