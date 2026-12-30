import { test } from "node:test";
import assert from "node:assert/strict";
import { summarize, withSelection } from "../app/lib/cartItems.mjs";

const items = [
  { productId: 1, price: 100, qty: 2 }, // saved before selection existed
  { productId: 2, price: 50, qty: 1 },
];

test("everything is selected to begin with", () => {
  assert.equal(summarize(items).total, 250);
});

test("only ticked items are totalled and ordered, the count keeps all", () => {
  const cart = summarize(withSelection(items, 1, false));
  assert.deepEqual(cart.selectedItems.map((i) => i.productId), [2]);
  assert.equal(cart.total, 50);
  assert.equal(cart.itemCount, 3);
});

test("select all changes every item", () => {
  assert.equal(summarize(withSelection(items, null, false)).selectedItems.length, 0);
});
