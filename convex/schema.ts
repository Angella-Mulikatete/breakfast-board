import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const itemValidator = v.object({ name: v.string(), price: v.number() });

export const statusValidator = v.union(
  v.literal("ordered"),
  v.literal("bought"),
  v.literal("delivered"),
);

export default defineSchema({
  people: defineTable({
    name: v.string(),
    nameKey: v.string(),
    // Whole UGX. Positive = credit (Emma owes them), negative = they owe Emma.
    balance: v.number(),
  }).index("by_nameKey", ["nameKey"]),

  orders: defineTable({
    personId: v.id("people"),
    // "YYYY-MM-DD" in Kampala time.
    date: v.string(),
    items: v.array(itemValidator),
    total: v.number(),
    cashGiven: v.number(),
    status: statusValidator,
    boughtAt: v.optional(v.number()),
    // Snapshot taken when Emma marks the order delivered.
    delivery: v.optional(
      v.object({
        at: v.number(),
        previousBalance: v.number(),
        changeDue: v.number(),
        changeGiven: v.number(),
        newBalance: v.number(),
      }),
    ),
  })
    .index("by_date", ["date"])
    .index("by_person_date", ["personId", "date"]),

  // Sent notifications. Open pages read these for in-app toasts; old ones are pruned.
  // audience: "emma" or "person:<nameKey>" (see convex/model/notify.ts).
  notifications: defineTable({
    audience: v.string(),
    title: v.string(),
    body: v.string(),
    url: v.string(),
  }).index("by_audience", ["audience"]),

  // One row per (device, audience) that turned on push notifications. A device can
  // be both Emma's and an employee's, since a browser has one subscription per site.
  pushSubscriptions: defineTable({
    audience: v.string(),
    endpoint: v.string(),
    p256dh: v.string(),
    auth: v.string(),
  })
    .index("by_endpoint_audience", ["endpoint", "audience"])
    .index("by_audience", ["audience"]),
});
