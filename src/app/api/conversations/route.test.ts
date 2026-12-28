// Project PRJX | Change CHG-PRJX-20261228-002 | 28 Dec 2026
// Runs the real route against an in-memory Postgres with row level security on, so the access rules decide.
// The rules below are copies of the live ones; the participant insert rule comes from the 0029 file itself.
import { beforeEach, describe, expect, mock, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

const ORG_A = "00000000-0000-0000-0000-00000000000a";
const ORG_B = "00000000-0000-0000-0000-00000000000b";
const [ALICE, AMAN, BOB] = ["1", "2", "3"].map((n) => `00000000-0000-0000-0000-00000000000${n}`);

let db: PGlite;
let actor = ALICE;

async function asActor<T>(run: () => Promise<T>) {
  await db.exec(`set test.uid = '${actor}'; set role authenticated;`);
  try {
    return { data: await run(), error: null };
  } catch (e) {
    const err = e as { message: string; code?: string };
    return { data: null, error: { message: err.message, code: err.code } };
  } finally {
    await db.exec("reset role;");
  }
}

// The few database client calls the route makes, turned into SQL. As in the real client, an insert only
// reads the row back (RETURNING) when .select() is chained onto it.
type Row = Record<string, string>;
function from(table: string) {
  const insert = (value: Row | Row[], returning: boolean) => {
    const rows = Array.isArray(value) ? value : [value];
    const columns = Object.keys(rows[0]);
    const params = rows.flatMap((row) => columns.map((c) => row[c]));
    const tuples = rows.map((_, i) => `(${columns.map((_c, j) => `$${i * columns.length + j + 1}`).join(", ")})`);
    const sql = `insert into ${table} (${columns.join(", ")}) values ${tuples.join(", ")}${returning ? " returning *" : ""}`;
    return asActor(async () => (await db.query(sql, params)).rows[0] ?? null);
  };
  return {
    insert: (value: Row | Row[]) => ({
      then: (ok: (v: unknown) => unknown, bad?: (e: unknown) => unknown) => insert(value, false).then(ok, bad),
      select: () => ({ single: () => insert(value, true) }),
    }),
    select: () => ({
      eq: (column: string, id: string) => ({
        single: () =>
          asActor(async () => {
            const { rows } = await db.query(`select * from ${table} where ${column} = $1`, [id]);
            if (rows.length !== 1) throw new Error("not exactly one row");
            return rows[0];
          }),
      }),
    }),
  };
}

mock.module("@/lib/supabase/server", () => ({ createClient: async () => ({ from }) }));
mock.module("@/lib/supabase/auth-guard", () => ({
  requireAuth: async () => ({ user: { id: actor, email: null }, organizationId: actor === BOB ? ORG_B : ORG_A, role: "member", response: null }),
}));

const { POST } = await import("./route");

async function start(who: string, participantUserIds: string[]) {
  actor = who;
  const request = new Request("http://localhost/api/conversations", { method: "POST", body: JSON.stringify({ participantUserIds }) });
  const response = await POST(request as never);
  return { status: response.status, body: (await response.json()) as { id?: string; organization_id?: string; error?: string } };
}

async function visibleTo(who: string) {
  actor = who;
  const { data } = await asActor(async () => (await db.query<{ id: string }>("select id from conversations")).rows.map((r) => r.id));
  return data;
}

const participants = async () =>
  (await db.query<{ user_id: string }>("select user_id from conversation_participants order by user_id")).rows.map((r) => r.user_id);

beforeEach(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth to authenticated;
    create table public.memberships (user_id uuid, organization_id uuid);
    create table public.conversations (id uuid primary key default gen_random_uuid(), organization_id uuid not null, created_at timestamptz not null default now());
    create table public.conversation_participants (conversation_id uuid references public.conversations(id), user_id uuid, primary key (conversation_id, user_id));
    create function public.is_conversation_participant(p_conversation_id uuid, p_user_id uuid) returns boolean
      language sql stable security definer set search_path = public as $$
      select exists (select 1 from public.conversation_participants where conversation_id = p_conversation_id and user_id = p_user_id) $$;
    alter table public.conversations enable row level security;
    alter table public.conversation_participants enable row level security;
    create policy c_insert on public.conversations for insert
      with check (organization_id in (select organization_id from public.memberships where user_id = auth.uid()));
    create policy c_select on public.conversations for select
      using (id in (select conversation_id from public.conversation_participants where user_id = auth.uid()));
    create policy p_select on public.conversation_participants for select
      using (public.is_conversation_participant(conversation_id, auth.uid()));
    grant select on public.memberships to authenticated;
    grant insert, select on public.conversations, public.conversation_participants to authenticated;
    insert into public.memberships values ('${ALICE}', '${ORG_A}'), ('${AMAN}', '${ORG_A}'), ('${BOB}', '${ORG_B}');
  `);
  await db.exec(readFileSync(join(import.meta.dir, "../../../../drizzle/0029_conversation_participant_org_check.sql"), "utf8"));
});

describe("starting a conversation", () => {
  test("reading the new row back before anyone is in it is refused by the database (the old fault)", async () => {
    actor = ALICE;
    const { error } = await from("conversations").insert({ organization_id: ORG_A }).select().single();
    expect(error?.code).toBe("42501");
  }, 60_000);

  test("succeeds, with exactly the creator and the chosen colleague in it", async () => {
    const { status, body } = await start(ALICE, [AMAN]);
    expect(status).toBe(201);
    expect(body.organization_id).toBe(ORG_A);
    expect(await participants()).toEqual([ALICE, AMAN]);
    expect(await visibleTo(AMAN)).toEqual([body.id!]);
  }, 60_000);

  test("is not visible to people who are not in it", async () => {
    expect((await start(ALICE, [])).status).toBe(201);
    expect(await visibleTo(AMAN)).toEqual([]);
    expect(await visibleTo(BOB)).toEqual([]);
  }, 60_000);

  test("refuses a person from another organisation and adds nobody", async () => {
    const { status } = await start(ALICE, [BOB]);
    expect(status).toBe(500);
    expect(await participants()).toEqual([]);
    expect(await visibleTo(ALICE)).toEqual([]);
    expect(await visibleTo(BOB)).toEqual([]);
  }, 60_000);
});
