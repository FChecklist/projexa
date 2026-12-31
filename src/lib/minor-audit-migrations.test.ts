/// <reference types="bun-types" />
// Project PRJX | v0.4.1 | Change CHG-PRJX-20261231-001 | 31 Dec 2026
// Runs the new migration files on an in-memory Postgres and checks the rules they add.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

const ORG = "00000000-0000-0000-0000-00000000000a";
const [OWNER, ADMIN, NEW] = ["1", "2", "3"].map((n) => `00000000-0000-0000-0000-00000000000${n}`);
const sql = (file: string) => readFileSync(join(import.meta.dir, "../../drizzle", file), "utf8");

async function setup() {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth to authenticated;
    create table public.organizations (id uuid primary key, name text);
    create table public.profiles (id uuid primary key, email text);
    create table public.memberships (user_id uuid, organization_id uuid, role text, primary key (user_id, organization_id));
    create table public.security_audit_log (event text, target_user_id uuid, target_email text, actor text, metadata jsonb);
    insert into public.organizations values ('${ORG}', 'A');
    insert into public.profiles values ('${OWNER}', 'owner@example.invalid'), ('${ADMIN}', 'admin@example.invalid'), ('${NEW}', 'new@example.invalid');
    insert into public.memberships values ('${OWNER}', '${ORG}', 'owner'), ('${ADMIN}', '${ORG}', 'admin');
  `);
  await db.exec(sql("0015_org_invites.sql"));
  await db.exec(sql("0031_org_invite_owner_rules.sql"));
  await db.exec(sql("0032_memberships_keep_owner_admin.sql"));
  await db.exec("grant select on public.memberships to authenticated; grant select, insert, update on public.org_invites to authenticated;");
  return db;
}

async function invite(db: PGlite, token: string, email: string, role: string, invitedBy: string) {
  await db.query("insert into public.org_invites (organization_id, email, role, token, invited_by) values ($1, $2, $3, $4, $5)", [ORG, email, role, token, invitedBy]);
}

async function accept(db: PGlite, user: string, token: string) {
  await db.exec(`set test.uid = '${user}'`);
  return db.query("select public.accept_org_invite($1)", [token]);
}

describe("organisation invitations (0031)", () => {
  test("an admin cannot insert an owner invitation; an owner can", async () => {
    const db = await setup();
    const insertAs = async (user: string) => {
      await db.exec(`set test.uid = '${user}'; set role authenticated;`);
      try {
        await invite(db, `t-${user}`, `x${user.slice(-1)}@example.invalid`, "owner", user);
        return true;
      } catch {
        return false;
      } finally {
        await db.exec("reset role;");
      }
    };
    expect(await insertAs(ADMIN)).toBe(false);
    expect(await insertAs(OWNER)).toBe(true);
  }, 60_000);

  test("an existing owner invitation made by an admin is refused", async () => {
    const db = await setup();
    await invite(db, "t1", "new@example.invalid", "owner", ADMIN);
    await expect(accept(db, NEW, "t1")).rejects.toThrow("Only an owner");
  }, 60_000);

  test("an existing member keeps their role and the invitation stays unused", async () => {
    const db = await setup();
    await invite(db, "t2", "admin@example.invalid", "member", OWNER);
    await expect(accept(db, ADMIN, "t2")).rejects.toThrow("already a member");
    const row = await db.query<{ accepted_at: unknown }>("select accepted_at from public.org_invites where token = 't2'");
    expect(row.rows[0]!.accepted_at).toBeNull();
  }, 60_000);

  test("a new person still joins", async () => {
    const db = await setup();
    await invite(db, "t3", "new@example.invalid", "pm", ADMIN);
    await accept(db, NEW, "t3");
    const row = await db.query<{ role: string }>(`select role from public.memberships where user_id = '${NEW}'`);
    expect(row.rows[0]!.role).toBe("pm");
  }, 60_000);
});

describe("an organisation keeps an owner and an admin (0032)", () => {
  test("the only owner cannot be demoted, even while an admin remains", async () => {
    const db = await setup();
    await expect(db.exec(`update public.memberships set role = 'member' where user_id = '${OWNER}'`)).rejects.toThrow("at least one owner");
  }, 60_000);

  test("an admin can be demoted while an owner remains; one statement cannot demote everyone", async () => {
    const db = await setup();
    await expect(db.exec("update public.memberships set role = 'member'")).rejects.toThrow("at least one");
    await db.exec(`update public.memberships set role = 'member' where user_id = '${ADMIN}'`);
  }, 60_000);
});

describe("contact requests (0030)", () => {
  test("a browser key can no longer insert directly", async () => {
    const db = new PGlite();
    await db.exec("create role anon; create role authenticated; create role service_role;");
    await db.exec(sql("0010_marketing_contact_requests.sql"));
    await db.exec(sql("0018_enable_rls_contact_requests.sql"));
    await db.exec(sql("0030_contact_requests_server_only_insert.sql"));
    await db.exec("grant insert on public.contact_requests to anon; set role anon;");
    await expect(db.query("insert into public.contact_requests (id, name, email) values ('1', 'n', 'e@example.invalid')")).rejects.toThrow("row-level security");
  }, 60_000);
});
