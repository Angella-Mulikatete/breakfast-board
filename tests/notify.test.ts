import { describe, expect, it } from "vitest";
import {
  EMMA,
  orderBought,
  orderCancelled,
  orderDelivered,
  orderEdited,
  orderPlaced,
  personAudience,
} from "../convex/model/notify";

const items = [
  { name: "2 chapatis", price: 2000 },
  { name: "Tea", price: 500 },
];

describe("audiences", () => {
  it("separates Emma from each person", () => {
    expect(EMMA).toBe("emma");
    expect(personAudience("joseph")).toBe("person:joseph");
  });
});

describe("messages to Emma", () => {
  it("announces a new order with items, total and cash", () => {
    const m = orderPlaced({ name: "Joseph", items, total: 2500, cashGiven: 5000, updated: false });
    expect(m.title).toBe("Joseph placed an order");
    expect(m.body).toBe("2 chapatis, Tea · UGX 2,500 · paid UGX 5,000");
    expect(m.url).toBe("/emma");
  });

  it("says when an order changed, and when nothing was paid", () => {
    const m = orderPlaced({ name: "Joseph", items, total: 2500, cashGiven: 0, updated: true });
    expect(m.title).toBe("Joseph changed their order");
    expect(m.body).toBe("2 chapatis, Tea · UGX 2,500 · paying later");
  });

  it("announces a cancellation", () => {
    expect(orderCancelled({ name: "Liz" })).toMatchObject({
      title: "Liz cancelled their order",
      body: "It's been taken off today's list.",
      url: "/emma",
    });
  });
});

describe("messages to employees", () => {
  it("bought: tells them the change to collect", () => {
    expect(orderBought({ change: 3000 })).toMatchObject({
      title: "Emma has bought your breakfast",
      body: "It's on the way. Collect UGX 3,000 change when it arrives.",
      url: "/",
    });
    expect(orderBought({ change: 0 }).body).toBe("It's on the way. No change due.");
    expect(orderBought({ change: -1500 }).body).toBe("It's on the way. You'll owe Emma UGX 1,500.");
  });

  it("delivered: change handed over and anything carried forward", () => {
    expect(orderDelivered({ changeGiven: 3000, newBalance: 0 })).toMatchObject({
      title: "Your breakfast has been delivered",
      body: "Emma gave you UGX 3,000 change.",
    });
    expect(orderDelivered({ changeGiven: 2000, newBalance: 1000 }).body).toBe(
      "Emma gave you UGX 2,000 change. He's keeping UGX 1,000 towards your next order.",
    );
    expect(orderDelivered({ changeGiven: 0, newBalance: -500 }).body).toBe(
      "Emma gave you UGX 0 change. You owe UGX 500, added to your next order.",
    );
  });

  it("edited: new total and change", () => {
    expect(orderEdited({ total: 2500, change: 2500 })).toMatchObject({
      title: "Emma updated your order",
      body: "New total UGX 2,500. Your change: UGX 2,500.",
    });
    expect(orderEdited({ total: 6000, change: -1000 }).body).toBe(
      "New total UGX 6,000. You'll owe Emma UGX 1,000.",
    );
  });
});
