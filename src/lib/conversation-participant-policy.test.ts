// Project PRJX | Change CHG-PRJX-20261228-001 | 28 Dec 2026
// Runs the real migration file on an in-memory Postgres and checks who may be added to a conversation.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

const ORG_A = "00000000-0000-0000-0000-00000000000a";
const ORG_B = "00000000-0000-0000-0000-00000000000b";
const [ALICE, AMAN, BOB] = ["1", "2", "3"].map((n) => `00000000-0000-0000-0000-00000000000${n}`);
const CONVO = "00000000-0000-0000-0000-0000000000c0";

async function setup() {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth to authenticated;
    create table public.memberships (user_id uuid, organization_id uuid);
    create table public.conversations (id uuid primary key, organization_id uuid);
    create table public.conversation_participants (conversation_id uuid, user_id uuid, primary key (conversation_id, user_id));
    alter table public.conversation_participants enable row level security;
    grant insert, select on public.conversation_participants to authenticated;
    insert into public.memberships values ('${ALICE}', '${ORG_A}'), ('${AMAN}', '${ORG_A}'), ('${BOB}', '${ORG_B}');
    insert into public.conversations values ('${CONVO}', '${ORG_A}');
  `);
  await db.exec(readFileSync(join(import.meta.dir, "../../drizzle/0029_conversation_participant_org_check.sql"), "utf8"));
  return db;
}

async function addAs(db: PGlite, actor: string, ...users: string[]) {
  await db.exec(`set test.uid = '${actor}'; set role authenticated;`);
  try {
    await db.query(`insert into public.conversation_participants values ${users.map((u) => `('${CONVO}', '${u}')`).join(", ")}`);
    return true;
  } catch {
    return false;
  } finally {
    await db.exec("reset role;");
  }
}

describe("who may be added to a conversation", () => {
  test("a new conversation takes its creator and colleagues in one insert", async () => {
    const db = await setup();
    expect(await addAs(db, ALICE, ALICE, AMAN)).toBe(true);
  }, 60_000);

  test("a person from another organisation cannot add themselves", async () => {
    const db = await setup();
    expect(await addAs(db, BOB, BOB)).toBe(false);
    await addAs(db, ALICE, ALICE);
    expect(await addAs(db, BOB, BOB)).toBe(false);
  }, 60_000);

  test("a participant cannot add a person from another organisation", async () => {
    const db = await setup();
    await addAs(db, ALICE, ALICE);
    expect(await addAs(db, ALICE, BOB)).toBe(false);
  }, 60_000);

  test("a colleague who is not in the conversation cannot add themselves, but a participant can add them", async () => {
    const db = await setup();
    await addAs(db, ALICE, ALICE);
    expect(await addAs(db, AMAN, AMAN)).toBe(false);
    expect(await addAs(db, ALICE, AMAN)).toBe(true);
  }, 60_000);
});
