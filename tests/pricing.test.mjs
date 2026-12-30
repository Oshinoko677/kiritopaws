import { test } from "node:test";
import assert from "node:assert/strict";
import { discountPercent, flashSale, rupees } from "../app/lib/pricing.mjs";
import { formatAge, isValidAge } from "../app/lib/age.mjs";
import { withCurrentProducts } from "../app/lib/cartItems.mjs";

test("only a higher old price is a discount", () => {
  assert.equal(discountPercent(75, 100), 25);
  for (const old of [0, null, 75, 50]) assert.equal(discountPercent(75, old), 0);
});

test("flash sale lists discounted products, biggest discount first", () => {
  const products = [
    { id: 1, price: 90, old_price: 100 },
    { id: 2, price: 100, old_price: 0 },
    { id: 3, price: 50, old_price: 100 },
    { id: 4, price: 100, old_price: 80 },
  ];
  assert.deepEqual(flashSale(products, 4).map((p) => p.id), [3, 1]);
  assert.equal(flashSale(products, 1).length, 1);
});

test("saved cart items take today's price and keep quantity and selection", () => {
  const items = [{ productId: 1, price: 100, qty: 2, selected: false }, { productId: 2, price: 50, qty: 1 }];
  const [first, gone] = withCurrentProducts(items, [{ id: 1, name: "Food", price: 120, imageUrl: "a.jpg" }]);
  assert.deepEqual(first, { productId: 1, name: "Food", price: 120, imageUrl: "a.jpg", qty: 2, selected: false });
  assert.equal(gone, items[1]);
});

test("ages read in years", () => {
  assert.equal(formatAge("2"), "2 years");
  assert.equal(formatAge("1"), "1 year");
  assert.equal(formatAge("0.5"), "0.5 years");
  assert.equal(formatAge(""), "");
  assert.equal(formatAge(null), "");
  assert.equal(formatAge("6 months"), "6 months");
});

test("age must be a number or empty", () => {
  for (const ok of ["", "0", "2", "1.5"]) assert.ok(isValidAge(ok), ok);
  for (const bad of ["two", "-1", "1e3", "2 years"]) assert.ok(!isValidAge(bad), bad);
});

test("prices are grouped for reading", () => {
  assert.equal(rupees(2499), "Rs. 2,499");
  assert.equal(rupees("650"), "Rs. 650");
});
