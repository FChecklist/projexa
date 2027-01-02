/// <reference types="bun-types" />
// Project PRJX | v0.4.1 | Change CHG-PRJX-20261231-002 | 31 Dec 2026
// Revoking an invitation: a database refusal is answered as a refusal, not as a server error.
import { describe, expect, mock, test } from "bun:test";
import { requireRole, ROLE_GROUPS, type AuthContext } from "@/lib/supabase/auth-guard";

let result: { data: unknown; error: { code: string; message: string } | null };
const ctx: AuthContext = { user: { id: "u1", email: "a@example.invalid" }, organizationId: "org1", role: "admin", response: null };

mock.module("@/lib/supabase/auth-guard", () => ({ requireAuth: async () => ctx, requireRole, ROLE_GROUPS }));
mock.module("@/lib/supabase/server", () => ({
  createClient: async () => {
    const chain: Record<string, unknown> = {};
    for (const m of ["from", "update", "eq", "is", "select"]) chain[m] = () => chain;
    chain.maybeSingle = async () => result;
    return chain;
  },
}));

const { DELETE } = await import("./route");
const revoke = () => DELETE(new Request("http://test/api/org/invites/i1", { method: "DELETE" }), { params: Promise.resolve({ id: "i1" }) });

describe("DELETE /api/org/invites/[id]", () => {
  test("refused by the database rule: 403 with a plain sentence", async () => {
    result = { data: null, error: { code: "42501", message: "new row violates row-level security policy" } };
    const res = await revoke();
    expect(res.status).toBe(403);
    expect((await res.json()).error).toBe("Only an owner can revoke an owner invitation.");
  });

  test("revoked: 200", async () => {
    result = { data: { id: "i1" }, error: null };
    expect((await revoke()).status).toBe(200);
  });
});
