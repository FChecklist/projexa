/// <reference types="bun-types" />
// Project PRJX | v0.4.1 | Change CHG-PRJX-20261231-003 | 31 Dec 2026
// Runs drizzle/0034 on an in-memory Postgres and checks who can accept an invitation.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

const ORG = "00000000-0000-0000-0000-00000000000a";
const [OWNER, INVITED, OTHER] = ["1", "2", "3"].map((n) => `00000000-0000-0000-0000-00000000000${n}`);
const sql = (file: string) => readFileSync(join(import.meta.dir, "../../drizzle", file), "utf8");

async function setup() {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create table auth.users (id uuid primary key, email text);
    grant usage on schema auth to authenticated;
    create table public.organizations (id uuid primary key, name text);
    create table public.profiles (id uuid primary key, email text, display_name text);
    create table public.memberships (user_id uuid, organization_id uuid, role text, primary key (user_id, organization_id));
    create table public.security_audit_log (event text, target_user_id uuid, target_email text, actor text, metadata jsonb);
    insert into auth.users values ('${OWNER}', 'owner@example.invalid'), ('${INVITED}', 'Invited@example.invalid'), ('${OTHER}', 'other@example.invalid');
    insert into public.profiles (id, email) select id, email from auth.users;
    insert into public.organizations values ('${ORG}', 'A');
    insert into public.memberships values ('${OWNER}', '${ORG}', 'owner');
    grant select, update on public.profiles to anon, authenticated;
  `);
  await db.exec(sql("0015_org_invites.sql"));
  await db.exec(sql("0034_invite_signin_address.sql"));
  await db.query("insert into public.org_invites (organization_id, email, role, token, invited_by) values ($1, 'invited@example.invalid', 'pm', 't1', $2)", [ORG, OWNER]);
  return db;
}

async function accept(db: PGlite, user: string) {
  await db.exec(`set test.uid = '${user}'`);
  return db.query("select public.accept_org_invite('t1')");
}

const members = async (db: PGlite, user: string) => (await db.query(`select role from public.memberships where user_id = '${user}'`)).rows;

describe("invitation acceptance (0034)", () => {
  test("the invited person joins (address compared without regard to case)", async () => {
    const db = await setup();
    await accept(db, INVITED);
    expect(await members(db, INVITED)).toEqual([{ role: "pm" }]);
  }, 60_000);

  test("a profile address that differs from the sign-in address does not let someone else in", async () => {
    const db = await setup();
    await db.exec(`update public.profiles set email = 'invited@example.invalid' where id = '${OTHER}'`);
    await expect(accept(db, OTHER)).rejects.toThrow("different email address");
    expect(await members(db, OTHER)).toEqual([]);
    const invite = await db.query<{ accepted_at: unknown }>("select accepted_at from public.org_invites where token = 't1'");
    expect(invite.rows[0]!.accepted_at).toBeNull();
  }, 60_000);

  test("a signed-in person can change their display name but not their profile address", async () => {
    const db = await setup();
    await db.exec(`set role authenticated`);
    await db.exec(`update public.profiles set display_name = 'N' where id = '${OTHER}'`);
    await expect(db.exec(`update public.profiles set email = 'x@example.invalid' where id = '${OTHER}'`)).rejects.toThrow("permission denied");
  }, 60_000);
});
