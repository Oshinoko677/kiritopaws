// A throwaway Postgres running supabase/setup.sql, with just enough of
// Supabase's auth and storage schemas for it to load.
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";

const stubs = `
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id bigint generated always as identity primary key, bucket_id text, name text);
create function storage.foldername(name text) returns text[] language sql immutable as
  $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
alter table storage.objects enable row level security;
grant usage on schema storage to anon, authenticated;
grant select, insert, delete on storage.objects to authenticated;
`;

export const setupSql = () => readFile(new URL("../supabase/setup.sql", import.meta.url), "utf8");

// existing: SQL for tables that were there before setup.sql ran
export async function createDb(existing = "") {
  const db = new PGlite();
  await db.exec(stubs);
  await db.exec(existing);
  await db.exec(await setupSql());

  // Runs a query the way the app would: as that user, with row level security on
  async function as(uid, sql, params = []) {
    await db.query("select set_config('test.uid', $1, false)", [uid || ""]);
    await db.exec(`set role ${uid ? "authenticated" : "anon"}`);
    try {
      return (await db.query(sql, params)).rows;
    } finally {
      await db.exec("reset role");
    }
  }

  let n = 0;
  async function user(role = "Customer") {
    const id = `00000000-0000-0000-0000-${String(++n).padStart(12, "0")}`;
    await db.query("insert into auth.users(id, email, raw_user_meta_data) values ($1, $2, $3)", [id, `u${n}@test.local`, { owner_name: "User " + n }]);
    if (role !== "Customer") await db.query("update profiles set role = $1 where id = $2", [role, id]);
    return id;
  }

  const one = async (sql, params) => (await db.query(sql, params)).rows[0];
  return { db, as, user, one };
}
