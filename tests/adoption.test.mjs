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

test("admins and the owner hear about new requests", async () => {
  assert.equal((await messages(admin)).filter((m) => /^New adoption request for Momo/.test(m)).length, 2);
  assert.equal((await messages(owner)).filter((m) => m === "Someone asked to adopt Momo.").length, 2);
});

test("the database refuses a second pending copy", async () => {
  await assert.rejects(
    db.query("insert into adoption_requests(pet_id, user_id, message) values ($1, $2, 'again')", [pet, first]),
    /adoption_one_pending/,
  );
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
  assert.ok((await messages(owner)).some((m) => /was approved/.test(m)));
  await assert.rejects(decide(admin, await requestId(second), "Approved"), /already reviewed/);
});

test("a deleted applicant does not block a decision", async () => {
  const gone = await user();
  const keep = await user();
  const [{ id }] = await as(owner, "select create_pet($1::jsonb, '9811111111') as id", [JSON.stringify({ name: "Kiwi", type: "Bird" })]);
  for (const uid of [gone, keep]) await as(uid, "select request_adoption($1, 'please')", [id]);
  await db.query("delete from auth.users where id = $1", [gone]);
  const req = await one("select id from adoption_requests where pet_id = $1 and user_id = $2", [id, keep]);
  await decide(admin, req.id, "Approved");
});

test("users reach only their own photo folder", async () => {
  await db.query("insert into storage.objects(bucket_id, name) values ('photos', $1)", [owner + "/a.webp"]);
  assert.equal((await as(first, "delete from storage.objects returning id")).length, 0);
  assert.equal((await as(owner, "delete from storage.objects returning id")).length, 1);
});

test("setup.sql can be run again", async () => {
  await db.exec(await setupSql());
});
