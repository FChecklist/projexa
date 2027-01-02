/// <reference types="bun-types" />
// Project PRJX | v0.4.1 | Change CHG-PRJX-20261231-002 | 31 Dec 2026
// Runs drizzle/0033 on an in-memory Postgres that has the rules as they were before it, and checks sign-up and access.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

const [ALICE, BOB] = ["1", "2"].map((n) => `00000000-0000-0000-0000-00000000000${n}`);
const [OLD_EMPTY, NEW_ORG] = ["a", "b"].map((n) => `00000000-0000-0000-0000-00000000000${n}`);

async function setup() {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth to authenticated;
    create table public.organizations (id uuid primary key, name text);
    create table public.memberships (user_id uuid, organization_id uuid, role text, primary key (user_id, organization_id));
    create function public.organization_has_any_member(p uuid) returns boolean language sql stable security definer as
      $$ select exists (select 1 from public.memberships where organization_id = p) $$;
    create function public.user_organization_ids(p uuid) returns setof uuid language sql stable security definer as
      $$ select organization_id from public.memberships where user_id = p $$;
    create function public.user_admin_organization_ids(p uuid) returns setof uuid language sql stable security definer as
      $$ select organization_id from public.memberships where user_id = p and role in ('owner', 'admin') $$;
    alter table public.organizations enable row level security;
    alter table public.memberships enable row level security;
    create policy "members can view teammates in their organization" on public.memberships for select
      using (organization_id in (select public.user_organization_ids(auth.uid())) or user_id = auth.uid());
    create policy "users can claim owner on a brand new org, or admins can add mem" on public.memberships for insert
      with check (user_id = auth.uid() and (not public.organization_has_any_member(organization_id)));
    create policy "authenticated users can create an organization" on public.organizations for insert with check (auth.uid() is not null);
    create policy "members can view their organization, or a brand new memberless " on public.organizations for select using (true);
    grant select, insert on public.organizations, public.memberships to authenticated;
    insert into public.organizations values ('${OLD_EMPTY}', 'left over');
  `);
  await db.exec(readFileSync(join(import.meta.dir, "../../drizzle/0033_organization_creator.sql"), "utf8"));
  return db;
}

async function as<T>(db: PGlite, user: string, query: string): Promise<T[]> {
  await db.exec(`set test.uid = '${user}'; set role authenticated;`);
  try {
    return (await db.query<T>(query)).rows;
  } finally {
    await db.exec("reset role;");
  }
}

const createOrg = `insert into public.organizations (id, name) values ('${NEW_ORG}', 'new') returning id`;
const claim = (user: string, org: string) => `insert into public.memberships values ('${user}', '${org}', 'owner')`;

describe("first owner of an organisation (0033)", () => {
  test("sign-up still works: create, read back, become owner", async () => {
    const db = await setup();
    expect(await as(db, ALICE, createOrg)).toHaveLength(1);
    await as(db, ALICE, claim(ALICE, NEW_ORG));
    expect(await as(db, ALICE, "select id from public.organizations")).toEqual([{ id: NEW_ORG }]);
  }, 60_000);

  test("nobody else can see or claim an organisation that has no members yet", async () => {
    const db = await setup();
    await as(db, ALICE, createOrg);
    expect(await as(db, BOB, "select id from public.organizations")).toEqual([]);
    await expect(as(db, BOB, claim(BOB, NEW_ORG))).rejects.toThrow("row-level security");
  }, 60_000);

  test("an older organisation with no recorded creator cannot be seen or claimed", async () => {
    const db = await setup();
    expect(await as(db, BOB, "select id from public.organizations")).toEqual([]);
    await expect(as(db, BOB, claim(BOB, OLD_EMPTY))).rejects.toThrow("row-level security");
  }, 60_000);

  test("another person's organisation stays hidden, and cannot be created in their name", async () => {
    const db = await setup();
    await as(db, ALICE, createOrg);
    await as(db, ALICE, claim(ALICE, NEW_ORG));
    expect(await as(db, BOB, "select id from public.organizations")).toEqual([]);
    await expect(as(db, BOB, `insert into public.organizations (id, name, created_by) values (gen_random_uuid(), 'x', '${ALICE}')`)).rejects.toThrow("row-level security");
  }, 60_000);
});
