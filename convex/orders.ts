import { ConvexError, v } from "convex/values";
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { itemValidator } from "./schema";
import {
  assertCashCovers,
  changeDue,
  cleanItems,
  itemsTotal,
  nameKey,
  settle,
  undoSettle,
  type Item,
} from "./model/ledger";
import { kampalaDate } from "../lib/dates";
import { splitToday } from "./model/today";
import { notify, notifyPerson } from "./notifications";
import {
  EMMA,
  orderBought,
  orderCancelled,
  orderDelivered,
  orderEdited,
  orderPlaced,
} from "./model/notify";

function fail(message: string): never {
  throw new ConvexError(message);
}

// Ledger helpers throw plain Errors; surface them to the UI as ConvexErrors.
function guard<T>(fn: () => T): T {
  try {
    return fn();
  } catch (err) {
    if (err instanceof ConvexError) throw err;
    fail(err instanceof Error ? err.message : String(err));
  }
}

async function findOrCreatePerson(ctx: MutationCtx, rawName: string) {
  const key = nameKey(rawName);
  if (!key) fail("Enter your name");
  const existing = await ctx.db
    .query("people")
    .withIndex("by_nameKey", (q) => q.eq("nameKey", key))
    .unique();
  if (existing) return existing._id;
  const displayName = rawName.trim().replace(/\s+/g, " ");
  return await ctx.db.insert("people", { name: displayName, nameKey: key, balance: 0 });
}

/** Change due on an order right now, using the person's current balance. */
async function currentChange(ctx: MutationCtx, order: { personId: Id<"people">; cashGiven: number; total: number }) {
  const person = await ctx.db.get(order.personId);
  return changeDue({ cashGiven: order.cashGiven, total: order.total, previousBalance: person?.balance ?? 0 });
}

/** A person's orders for a day, newest first (a handful at most). */
async function ordersOn(ctx: QueryCtx, personId: Id<"people">, date: string) {
  return await ctx.db
    .query("orders")
    .withIndex("by_person_date", (q) => q.eq("personId", personId).eq("date", date))
    .order("desc")
    .take(20);
}

async function loadOrder(ctx: MutationCtx, orderId: Id<"orders">) {
  const order = await ctx.db.get(orderId);
  if (!order) fail("Order not found");
  return order;
}

// ---------- Employee ----------

/**
 * Places an order, or updates today's open one if Emma hasn't bought it yet.
 * Once an order is delivered, the next call starts a new order.
 */
export const place = mutation({
  args: { name: v.string(), items: v.array(itemValidator), cashGiven: v.number() },
  handler: async (ctx, args) => {
    const items = guard(() => cleanItems(args.items));
    const total = itemsTotal(items);
    guard(() => assertCashCovers({ cashGiven: args.cashGiven, total }));
    const personId = await findOrCreatePerson(ctx, args.name);
    const date = kampalaDate();
    const fields = { items, total, cashGiven: args.cashGiven };

    const { current: existing } = splitToday(await ordersOn(ctx, personId, date));
    if (existing && existing.status !== "ordered") {
      fail("Emma has already bought your order. You can order again once it's delivered.");
    }
    const person = await ctx.db.get(personId);
    await notify(ctx, EMMA, orderPlaced({ name: person?.name ?? args.name, ...fields, updated: !!existing }));
    if (existing) {
      await ctx.db.patch(existing._id, fields);
      return existing._id;
    }
    return await ctx.db.insert("orders", { personId, date, status: "ordered", ...fields });
  },
});

/** The person's order in progress today, their last delivered one, and their balance. */
export const mine = query({
  args: { name: v.string(), date: v.string() },
  handler: async (ctx, { name, date }) => {
    const key = nameKey(name);
    if (!key) return null;
    const person = await ctx.db
      .query("people")
      .withIndex("by_nameKey", (q) => q.eq("nameKey", key))
      .unique();
    if (!person) return null;
    const { current, lastDelivered } = splitToday(await ordersOn(ctx, person._id, date));
    return { order: current, lastDelivered, balance: person.balance };
  },
});

/** A person's most recent orders (newest first, up to ~2 months) and current balance. */
export const history = query({
  args: { name: v.string() },
  handler: async (ctx, { name }) => {
    const key = nameKey(name);
    if (!key) return null;
    const person = await ctx.db
      .query("people")
      .withIndex("by_nameKey", (q) => q.eq("nameKey", key))
      .unique();
    if (!person) return null;
    const orders = await ctx.db
      .query("orders")
      .withIndex("by_person_date", (q) => q.eq("personId", person._id))
      .order("desc")
      .take(60);
    return {
      balance: person.balance,
      orders: orders.map((o) => ({
        _id: o._id,
        date: o.date,
        items: o.items,
        total: o.total,
        cashGiven: o.cashGiven,
        status: o.status,
        changeGiven: o.delivery?.changeGiven,
        newBalance: o.delivery?.newBalance,
      })),
    };
  },
});

/** Cancels an order that hasn't been bought yet. */
export const cancel = mutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, { orderId }) => {
    const order = await loadOrder(ctx, orderId);
    if (order.status !== "ordered") fail("This order has already been bought");
    await ctx.db.delete(orderId);
    const person = await ctx.db.get(order.personId);
    await notify(ctx, EMMA, orderCancelled({ name: person?.name ?? "Someone" }));
  },
});

// ---------- Emma ----------

/** All orders for a day, with names and the change each would get now. */
export const forDay = query({
  args: { date: v.string() },
  handler: async (ctx, { date }) => {
    const orders = await ctx.db
      .query("orders")
      .withIndex("by_date", (q) => q.eq("date", date))
      .collect();
    const rows = await Promise.all(
      orders.map(async (order) => {
        const person = await ctx.db.get(order.personId);
        const balance = person?.balance ?? 0;
        const previousBalance = order.delivery?.previousBalance ?? balance;
        return {
          ...order,
          personName: person?.name ?? "Unknown",
          previousBalance,
          changeDue:
            order.delivery?.changeDue ??
            changeDue({ cashGiven: order.cashGiven, total: order.total, previousBalance }),
        };
      }),
    );
    rows.sort((a, b) => a.personName.localeCompare(b.personName));
    return rows;
  },
});

/** Emma corrects items/prices (e.g. the shop price changed). */
export const editItems = mutation({
  args: { orderId: v.id("orders"), items: v.array(itemValidator) },
  handler: async (ctx, { orderId, items: raw }) => {
    const order = await loadOrder(ctx, orderId);
    if (order.status !== "ordered") fail("This order has been bought. Mark it not bought to edit it");
    const items: Item[] = guard(() => cleanItems(raw));
    const total = itemsTotal(items);
    await ctx.db.patch(orderId, { items, total });
    const change = await currentChange(ctx, { ...order, total });
    await notifyPerson(ctx, order.personId, orderEdited({ total, change }));
  },
});

export const setBought = mutation({
  args: { orderId: v.id("orders"), bought: v.boolean() },
  handler: async (ctx, { orderId, bought }) => {
    const order = await loadOrder(ctx, orderId);
    if (order.status === "delivered") fail("Undo delivery first");
    await ctx.db.patch(orderId, {
      status: bought ? "bought" : "ordered",
      boughtAt: bought ? Date.now() : undefined,
    });
    if (bought && order.status === "ordered") {
      await notifyPerson(ctx, order.personId, orderBought({ change: await currentChange(ctx, order) }));
    }
  },
});

/**
 * Hands over food and change. Anything due but not handed over becomes the
 * person's new balance. Runs as one transaction, so balances can't drift.
 */
export const deliver = mutation({
  args: { orderId: v.id("orders"), changeGiven: v.number() },
  handler: async (ctx, { orderId, changeGiven }) => {
    const order = await loadOrder(ctx, orderId);
    if (order.status === "delivered") fail("Already delivered");
    const person = await ctx.db.get(order.personId);
    if (!person) fail("Person not found");

    const previousBalance = person.balance;
    const due = changeDue({ cashGiven: order.cashGiven, total: order.total, previousBalance });
    const newBalance = guard(() => settle({ changeDue: due, changeGiven }));

    await ctx.db.patch(person._id, { balance: newBalance });
    await ctx.db.patch(orderId, {
      status: "delivered",
      boughtAt: order.boughtAt ?? Date.now(),
      delivery: { at: Date.now(), previousBalance, changeDue: due, changeGiven, newBalance },
    });
    await notifyPerson(ctx, order.personId, orderDelivered({ changeGiven, newBalance }));
  },
});

/** Reverses a delivery (mis-tap), restoring the balance. */
export const undoDeliver = mutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, { orderId }) => {
    const order = await loadOrder(ctx, orderId);
    if (order.status !== "delivered" || !order.delivery) fail("Not delivered");
    const person = await ctx.db.get(order.personId);
    if (!person) fail("Person not found");

    await ctx.db.patch(person._id, {
      balance: undoSettle({
        currentBalance: person.balance,
        previousBalance: order.delivery.previousBalance,
        newBalance: order.delivery.newBalance,
      }),
    });
    await ctx.db.patch(orderId, { status: "bought", delivery: undefined });
  },
});
