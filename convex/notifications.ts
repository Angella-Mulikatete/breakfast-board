import { v } from "convex/values";
import { internalMutation, internalQuery, mutation, query, type MutationCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { EMMA, personAudience, type Message } from "./model/notify";
import { nameKey } from "./model/ledger";

const KEEP_MS = 3 * 24 * 60 * 60 * 1000;

// Who a page is listening as: Emma, or the employee with this name.
const listenerValidator = v.union(
  v.object({ kind: v.literal("emma") }),
  v.object({ kind: v.literal("person"), name: v.string() }),
);

function audienceOf(listener: { kind: "emma" } | { kind: "person"; name: string }): string | null {
  if (listener.kind === "emma") return EMMA;
  const key = nameKey(listener.name);
  return key ? personAudience(key) : null;
}

/** Records a notification (for open pages) and sends it as a push to every device. */
export async function notify(ctx: MutationCtx, audience: string, message: Message) {
  await ctx.db.insert("notifications", { audience, ...message });
  await ctx.scheduler.runAfter(0, internal.pushSend.send, { audience, ...message });

  // Prune this audience's old notifications a few at a time.
  const old = await ctx.db
    .query("notifications")
    .withIndex("by_audience", (q) => q.eq("audience", audience).lt("_creationTime", Date.now() - KEEP_MS))
    .take(20);
  await Promise.all(old.map((n) => ctx.db.delete(n._id)));
}

/** Notifies the person who owns an order. */
export async function notifyPerson(ctx: MutationCtx, personId: Id<"people">, message: Message) {
  const person = await ctx.db.get(personId);
  if (person) await notify(ctx, personAudience(person.nameKey), message);
}

/** The newest notifications for a listener created after `since` (ms), newest first. */
export const since = query({
  args: { listener: listenerValidator, since: v.number() },
  handler: async (ctx, { listener, since }) => {
    const audience = audienceOf(listener);
    if (!audience) return [];
    return await ctx.db
      .query("notifications")
      .withIndex("by_audience", (q) => q.eq("audience", audience).gt("_creationTime", since))
      .order("desc")
      .take(20);
  },
});

/** Saves this device's push subscription for a listener (refreshing its keys). */
export const subscribe = mutation({
  args: {
    listener: listenerValidator,
    subscription: v.object({ endpoint: v.string(), p256dh: v.string(), auth: v.string() }),
  },
  handler: async (ctx, { listener, subscription }) => {
    const audience = audienceOf(listener);
    if (!audience) return;
    const existing = await ctx.db
      .query("pushSubscriptions")
      .withIndex("by_endpoint_audience", (q) => q.eq("endpoint", subscription.endpoint).eq("audience", audience))
      .unique();
    if (existing) await ctx.db.patch(existing._id, subscription);
    else await ctx.db.insert("pushSubscriptions", { audience, ...subscription });
  },
});

/** Stops this device getting a listener's notifications (turned off, or "Not you?"). */
export const unsubscribe = mutation({
  args: { listener: listenerValidator, endpoint: v.string() },
  handler: async (ctx, { listener, endpoint }) => {
    const audience = audienceOf(listener);
    if (!audience) return;
    const existing = await ctx.db
      .query("pushSubscriptions")
      .withIndex("by_endpoint_audience", (q) => q.eq("endpoint", endpoint).eq("audience", audience))
      .unique();
    if (existing) await ctx.db.delete(existing._id);
  },
});

// ---------- Used by the push sender ----------

export const subscriptionsFor = internalQuery({
  args: { audience: v.string() },
  handler: async (ctx, { audience }) =>
    await ctx.db
      .query("pushSubscriptions")
      .withIndex("by_audience", (q) => q.eq("audience", audience))
      .collect(),
});

/** Drops a device the push service says no longer exists (all its audiences). */
export const removeExpired = internalMutation({
  args: { endpoint: v.string() },
  handler: async (ctx, { endpoint }) => {
    const rows = await ctx.db
      .query("pushSubscriptions")
      .withIndex("by_endpoint_audience", (q) => q.eq("endpoint", endpoint))
      .collect();
    await Promise.all(rows.map((r) => ctx.db.delete(r._id)));
  },
});
