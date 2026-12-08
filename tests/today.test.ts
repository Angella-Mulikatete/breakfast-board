import { describe, expect, it } from "vitest";
import { splitToday } from "../convex/model/today";

const o = (id: string, status: "ordered" | "bought" | "delivered") => ({ id, status });

describe("splitToday (orders newest first)", () => {
  it("has nothing with no orders", () => {
    expect(splitToday([])).toEqual({ current: null, lastDelivered: null });
  });

  it("treats an ordered or bought order as current", () => {
    expect(splitToday([o("a", "ordered")]).current?.id).toBe("a");
    expect(splitToday([o("a", "bought")]).current?.id).toBe("a");
  });

  it("has no current order once everything is delivered", () => {
    expect(splitToday([o("b", "delivered"), o("a", "delivered")])).toEqual({
      current: null,
      lastDelivered: o("b", "delivered"),
    });
  });

  it("keeps the last delivered order alongside a new one", () => {
    const result = splitToday([o("b", "ordered"), o("a", "delivered")]);
    expect(result.current?.id).toBe("b");
    expect(result.lastDelivered?.id).toBe("a");
  });
});
