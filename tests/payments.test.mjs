import { test, before } from "node:test";
import assert from "node:assert/strict";
import { createDb } from "./db.mjs";
import { askEsewa, esewaConfig, sign, startEsewa } from "../app/lib/esewa.mjs";
import { askKhalti, khaltiConfig, startKhalti } from "../app/lib/khalti.mjs";

const env = { ESEWA_PRODUCT_CODE: "EPAYTEST", ESEWA_SECRET_KEY: "8gBm/:&EnhH.1/q", SUPABASE_SERVICE_ROLE_KEY: "x" };
const config = esewaConfig(env);

test("signatures match eSewa's published example", () => {
  assert.equal(sign({ total_amount: "110", transaction_uuid: "241028", product_code: "EPAYTEST" }, env.ESEWA_SECRET_KEY), "i94zsd3oXF6ZsSr/kGqT4sSzYQzjj1W/waxjWyRwaME=");
  const { fields } = startEsewa({ amount: "1300.00", id: "7-a", origin: "https://shop.test" }, config);
  assert.equal(fields.total_amount, "1300");
  assert.equal(fields.success_url, "https://shop.test/api/pay/return/7-a");
});

test("eSewa stays off without its settings, and test payments never count on the live site", () => {
  assert.equal(esewaConfig({}), null);
  assert.equal(esewaConfig({ ...env, VERCEL_ENV: "production" }), null);
  assert.match(esewaConfig({ ...env, ESEWA_PRODUCT_CODE: "SHOP", VERCEL_ENV: "production" }).formUrl, /^https:\/\/epay\./);
});

test("only a complete payment for the right amount counts", async () => {
  const ask = (reply) => askEsewa({ id: "7-a", amount: "1300" }, config, async () => Response.json({ product_code: "EPAYTEST", transaction_uuid: "7-a", total_amount: 1300, status: "COMPLETE", ref_id: "R1", ...reply }));
  assert.deepEqual(await ask({}), { state: "paid", ref: "R1" });
  for (const wrong of [{ total_amount: 1 }, { transaction_uuid: "8-b" }, { product_code: "OTHER" }, { status: "NOT_FOUND" }, { status: "CANCELED" }, { status: "FULL_REFUND" }]) {
    assert.equal((await ask(wrong)).state, "failed");
  }
  assert.equal((await ask({ status: "PENDING" })).state, "pending");
});

test("Khalti is asked in paisa, and only a completed payment counts", async () => {
  const khalti = khaltiConfig({ KHALTI_SECRET_KEY: "k", SUPABASE_SERVICE_ROLE_KEY: "x" });
  assert.match(khalti.api, /^https:\/\/dev\.khalti\.com/);
  assert.equal(khaltiConfig({}), null);
  assert.match(khaltiConfig({ KHALTI_SECRET_KEY: "k", SUPABASE_SERVICE_ROLE_KEY: "x", VERCEL_ENV: "production" }).api, /^https:\/\/khalti\.com/);
  let sent;
  const started = await startKhalti({ id: "7-a", orderId: 7, amount: "1300.50", origin: "https://shop.test" }, khalti, async (url, options) => {
    sent = JSON.parse(options.body);
    return Response.json({ pidx: "P1", payment_url: "https://test-pay.khalti.com/?pidx=P1" });
  });
  assert.equal(sent.amount, 130050);
  assert.equal(started.providerId, "P1");
  const ask = (reply, status = 200) => askKhalti({ provider_id: "P1", amount: "1300.50" }, khalti, async () => Response.json({ pidx: "P1", total_amount: 130050, status: "Completed", transaction_id: "T1", ...reply }, { status }));
  assert.deepEqual(await ask({}), { state: "paid", ref: "T1" });
  assert.equal((await ask({ total_amount: 1000 })).state, "failed");
  assert.equal((await ask({ status: "User canceled" }, 400)).state, "failed");
  assert.equal((await ask({ status: "Refunded" })).state, "failed");
  assert.equal((await ask({ status: "Pending" })).state, "pending");
  await assert.rejects(ask({ status: undefined, detail: "Invalid token." }, 401), /did not answer/);
});

let db, as, user, one, admin, buyer, product;
before(async () => {
  ({ db, as, user, one } = await createDb());
  admin = await user("Admin");
  buyer = await user();
  product = (await one("insert into products(name, price, stock) values ('Leash', 400, 50) returning id")).id;
});
async function esewaOrder(...uuids) {
  const [{ id }] = await as(buyer, "select place_order('Sita', '9800000000', 'Patan', $1::jsonb, 'eSewa') as id", [JSON.stringify([{ id: product, qty: 1 }])]);
  for (const uuid of uuids) await server("insert into online_payments(id, order_id, provider, amount) values ($1, $2, 'eSewa', 400)", [uuid, id]);
  return id;
}
async function server(sql, params) {
  await db.query("select set_config('test.uid', '', false)");
  await db.exec("set role service_role");
  try { return (await db.query(sql, params)).rows; } finally { await db.exec("reset role"); }
}
const confirm = (uuid) => server("select confirm_online_payment($1, $2)", [uuid, "REF-" + uuid]);
const status = async (id) => (await one("select payment_status from orders where id = $1", [id])).payment_status;
const adminNotes = async (text) => (await as(admin, "select 1 from notifications where message like $1", [`%${text}%`])).length;

test("the server marks an order paid once", async () => {
  const id = await esewaOrder("a1");
  assert.equal(await status(id), "Unpaid");
  await confirm("a1");
  await confirm("a1");
  assert.equal(await status(id), "Paid");
  assert.equal(await adminNotes(`#${id} was paid with eSewa`), 1);
  await assert.rejects(confirm("unknown"), /Payment not found/);
});

test("customers cannot mark an order paid or see payment records", async () => {
  const id = await esewaOrder("b1");
  await assert.rejects(as(buyer, "select confirm_online_payment('b1', 'x')"), /permission denied/);
  await assert.rejects(as(null, "select confirm_online_payment('b1', 'x')"), /permission denied/);
  await assert.rejects(as(buyer, "select * from online_payments"), /permission denied/);
  await assert.rejects(as(buyer, "update orders set payment_status = 'Paid'"), /permission denied/);
  assert.equal(await status(id), "Unpaid");
});

test("cancelled and double payments are flagged for a refund", async () => {
  const paidFirst = await esewaOrder("c1");
  await confirm("c1");
  await as(buyer, "select set_order_status($1, 'Cancelled')", [paidFirst]);
  assert.equal(await status(paidFirst), "Refund due");
  await assert.rejects(as(buyer, "select mark_order_refunded($1)", [paidFirst]), /Not allowed/);
  await as(admin, "select mark_order_refunded($1)", [paidFirst]);
  assert.equal(await status(paidFirst), "Refunded");

  const paidLate = await esewaOrder("d1");
  await as(buyer, "select set_order_status($1, 'Cancelled')", [paidLate]);
  await confirm("d1");
  assert.equal(await status(paidLate), "Refund due");

  const twice = await esewaOrder("e1", "e2");
  await confirm("e1");
  await confirm("e2");
  assert.equal(await status(twice), "Paid");
  assert.equal(await adminNotes(`#${twice} was paid twice`), 1);
});

test("orders still default to cash", async () => {
  const [{ id }] = await as(buyer, "select place_order('Sita', '9800000000', 'Patan', $1::jsonb) as id", [JSON.stringify([{ id: product, qty: 1 }])]);
  assert.equal((await one("select payment_method from orders where id = $1", [id])).payment_method, "Cash on delivery");
  await assert.rejects(as(buyer, "select place_order('Sita', '9800000000', 'Patan', '[{\"id\":1,\"qty\":1}]'::jsonb, 'Free')"), /Choose how to pay/);
});
