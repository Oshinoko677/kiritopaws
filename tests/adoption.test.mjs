import { test, before } from "node:test";
import assert from "node:assert/strict";
import { createDb, setupSql } from "./db.mjs";

let db, as, user, one, admin, owner, first, second, pet;

const request = (uid) => as(uid, "select request_adoption($1, 'I have a big garden')", [pet]);
const requestId = async (uid) => (await one("select id from adoption_requests where user_id = $1", [uid])).id;
const decide = (uid, id, status) => as(uid, "select set_adoption_status($1, $2)", [id, status]);
const contact = (uid) => as(uid, "select contact from pet_contacts where pet_id = $1", [pet]);
const messages = async (uid) => (await as(uid, "select message from notifications")).map((n) => n.message);

before(async () => {
  ({ db, as, user, one } = await createDb());
  admin = await user("Admin");
  owner = await user();
  first = await user();
  second = await user();
  const [row] = await as(owner, "select create_pet($1::jsonb, '9811111111') as id", [JSON.stringify({ name: "Momo", type: "Cat", location: "Patan" })]);
  pet = row.id;
});

test("owners and admins cannot request a pet", async () => {
  await assert.rejects(request(owner), /cannot request/);
  await assert.rejects(request(admin), /as a customer/);
});

test("one pending request per person", async () => {
  await request(first);
  await assert.rejects(request(first), /already have a pending request/);
  await request(second);
});

test("only an admin decides", async () => {
  await assert.rejects(decide(first, await requestId(first), "Approved"), /Admins only/);
});

test("the contact stays private until approval", async () => {
  assert.equal((await contact(first)).length, 0);
});

test("approval adopts the pet, rejects the others and tells everyone", async () => {
  await decide(admin, await requestId(first), "Approved");
  assert.equal((await one("select adopted from pets where id = $1", [pet])).adopted, true);
  assert.equal((await contact(first))[0].contact, "9811111111");
  assert.equal((await contact(second)).length, 0);
  assert.match((await messages(first))[0], /was approved/);
  assert.match((await messages(second))[0], /was not approved/);
  assert.match((await messages(owner))[0], /was approved/);
  await assert.rejects(decide(admin, await requestId(second), "Approved"), /already reviewed/);
});

test("users reach only their own photo folder", async () => {
  await db.query("insert into storage.objects(bucket_id, name) values ('photos', $1)", [owner + "/a.webp"]);
  assert.equal((await as(first, "delete from storage.objects returning id")).length, 0);
  assert.equal((await as(owner, "delete from storage.objects returning id")).length, 1);
});

test("setup.sql can be run again", async () => {
  await db.exec(await setupSql());
});
