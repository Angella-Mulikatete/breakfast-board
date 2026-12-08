// A person can order more than once a day, one at a time.

/**
 * From today's orders (newest first): the one still in progress (ordered or
 * bought), if any, and the most recently delivered one.
 */
export function splitToday<T extends { status: "ordered" | "bought" | "delivered" }>(orders: T[]) {
  return {
    current: orders.find((o) => o.status !== "delivered") ?? null,
    lastDelivered: orders.find((o) => o.status === "delivered") ?? null,
  };
}
