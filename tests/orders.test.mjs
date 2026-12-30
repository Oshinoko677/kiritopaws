import { test, before } from "node:test";
import assert from "node:assert/strict";
import { createDb } from "./db.mjs";

let db, as, user, one, admin, buyer, other, product;

const order = (uid, qty) =>
  as(uid, "select place_order('Sita', '9800000000', 'Kathmandu', $1::jsonb) as id", [JSON.stringify([{ id: product, qty }])]);
const stock = () => one("select stock, sold from products where id = $1", [product]);
const setStatus = (uid, id, status) => as(uid, "select set_order_status($1, $2)", [id, status]);

before(async () => {
  ({ db, as, user, one } = await createDb());
  admin = await user("Admin");
  buyer = await user();
  other = await user();
  product = (await one("insert into products(name, price, stock) values ('Dog food', 500, 10) returning id")).id;
});

test("an order takes stock and uses the database price", async () => {
  const [{ id }] = await order(buyer, 3);
  assert.deepEqual(await stock(), { stock: 7, sold: 3 });
  assert.equal(Number((await one("select total from orders where id = $1", [id])).total), 1500);
});

test("bad orders change nothing", async () => {
  await assert.rejects(order(buyer, 100), /Not enough stock/);
  await assert.rejects(order(buyer, 0), /Invalid quantity/);
  await assert.rejects(order(null, 1), /Please log in/);
  assert.deepEqual(await stock(), { stock: 7, sold: 3 });
});

test("only the buyer or an admin can cancel, and stock comes back once", async () => {
  const [{ id }] = await order(buyer, 2);
  await assert.rejects(setStatus(other, id, "Cancelled"), /Not allowed/);
  await assert.rejects(setStatus(buyer, id, "Delivered"), /Not allowed/);
  await setStatus(buyer, id, "Cancelled");
  assert.deepEqual(await stock(), { stock: 7, sold: 3 });
  await assert.rejects(setStatus(admin, id, "Cancelled"), /already cancelled/);
});

test("a shipped order can no longer be cancelled by the buyer", async () => {
  const [{ id }] = await order(buyer, 1);
  await setStatus(admin, id, "Shipped");
  await assert.rejects(setStatus(buyer, id, "Cancelled"), /Not allowed/);
});

test("delivery details are checked by the database", async () => {
  const bad = (name, phone, address) =>
    as(buyer, "select place_order($1, $2, $3, $4::jsonb)", [name, phone, address, JSON.stringify([{ id: product, qty: 1 }])]);
  await assert.rejects(bad("  ", "9800000000", "Patan"), /Enter your name/);
  for (const phone of ["", "abc", "12345", "-------"]) await assert.rejects(bad("Sita", phone, "Patan"), /valid phone/);
  await assert.rejects(bad("Sita", "9800000000", null), /delivery address/);
  assert.deepEqual(await stock(), { stock: 6, sold: 4 });
});

test("customers hear about updates and admins about cancellations", async () => {
  const [{ id }] = await order(buyer, 1);
  await setStatus(admin, id, "Shipped");
  await setStatus(admin, id, "Shipped");
  const mine = await as(buyer, "select message from notifications where message like $1", [`%#${id} is now%`]);
  assert.deepEqual(mine.map((n) => n.message), [`Your order #${id} is now shipped.`]);
  const [{ id: second }] = await order(buyer, 1);
  await setStatus(buyer, second, "Cancelled");
  const theirs = await as(admin, "select message from notifications where message like '%cancelled by the customer%'");
  assert.ok(theirs.some((n) => n.message.includes(`#${second} `)));
});

test("people see only their own orders and notifications", async () => {
  assert.equal((await as(other, "select * from orders")).length, 0);
  assert.equal((await as(other, "select * from notifications")).length, 0);
  const mine = await as(buyer, "select message from notifications order by id");
  assert.match(mine[0].message, /We received your order/);
  const theirs = await as(admin, "select message from notifications");
  assert.ok(theirs.length > 0 && theirs.every((n) => /^(New order|Order) #/.test(n.message)));
});

test("notifications cannot be forged or rewritten", async () => {
  await assert.rejects(as(buyer, "insert into notifications(user_id, message) values ($1, 'hi')", [other]), /permission denied/);
  await assert.rejects(as(buyer, "update notifications set message = 'x'"), /permission denied/);
  await as(buyer, "update notifications set read = true");
});
