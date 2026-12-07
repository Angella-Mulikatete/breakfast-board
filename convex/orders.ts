import { ConvexError, v } from "convex/values";
import { mutation, query, type MutationCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { itemValidator } from "./schema";
import {
  changeDue,
  cleanItems,
  itemsTotal,
  nameKey,
  settle,
  undoSettle,
  type Item,
} from "./model/ledger";
import { kampalaDate } from "../lib/dates";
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

function assertCash(cashGiven: number) {
  if (!Number.isInteger(cashGiven) || cashGiven < 0) {
    fail("Cash given must be a whole number of shillings, 0 or more");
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

async function loadOrder(ctx: MutationCtx, orderId: Id<"orders">) {
  const order = await ctx.db.get(orderId);
  if (!order) fail("Order not found");
  return order;
}

// ---------- Employee ----------

/** Places today's order, or updates it if Emma hasn't bought it yet. */
export const place = mutation({
  args: { name: v.string(), items: v.array(itemValidator), cashGiven: v.number() },
  handler: async (ctx, args) => {
    const items = guard(() => cleanItems(args.items));
    assertCash(args.cashGiven);
    const personId = await findOrCreatePerson(ctx, args.name);
    const date = kampalaDate();
    const fields = { items, total: itemsTotal(items), cashGiven: args.cashGiven };

    const existing = await ctx.db
      .query("orders")
      .withIndex("by_person_date", (q) => q.eq("personId", personId).eq("date", date))
      .unique();
    if (existing && existing.status !== "ordered") {
      fail("Emma has already bought your order, so it can't be changed. Ask him directly.");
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

/** The given person's order for a day, with their current balance. */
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
    const order = await ctx.db
      .query("orders")
      .withIndex("by_person_date", (q) => q.eq("personId", person._id).eq("date", date))
      .unique();
    return { order, balance: person.balance };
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
