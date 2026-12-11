/// <reference types="bun-types" />
// PR #507 audit B (major 1): PATCH /api/schedule/tasks/[id] had only requireAuth(), so a read-only client_viewer
// could write a task through it. This test proves the PATCH now enforces the FIELD tier (the schedule write tier).
import { describe, expect, test, mock } from "bun:test";
import { requireRole, ROLE_GROUPS, type AuthContext } from "@/lib/supabase/auth-guard";

let mockCtx: AuthContext;

mock.module("@/lib/supabase/auth-guard", () => ({
  requireAuth: async () => mockCtx,
  requireRole,
  ROLE_GROUPS,
}));

mock.module("@/lib/veridian-client", () => ({
  callVeridian: async () => ({ id: "t1", statusId: "done" }),
  VeridianApiError: class VeridianApiError extends Error {
    status = 502;
  },
}));

const { PATCH } = await import("./route");

function ctxWithRole(role: string | null): AuthContext {
  return { user: { id: "u1", email: "u1@example.com" }, organizationId: "org1", role, response: null };
}

function patchRequest(body: unknown = { statusId: "done" }) {
  return new Request("http://test/api/schedule/tasks/t1", {
    method: "PATCH",
    body: JSON.stringify(body),
  }) as unknown as import("next/server").NextRequest;
}

describe("PATCH /api/schedule/tasks/[id]", () => {
  test("rejects a client_viewer caller with 403", async () => {
    mockCtx = ctxWithRole("client_viewer");
    const res = await PATCH(patchRequest(), { params: Promise.resolve({ id: "t1" }) });
    expect(res.status).toBe(403);
  });
  test("accepts a site_engineer caller", async () => {
    mockCtx = ctxWithRole("site_engineer");
    const res = await PATCH(patchRequest(), { params: Promise.resolve({ id: "t1" }) });
    expect(res.status).toBe(200);
  });
  test("rejects a legacy member caller with 403", async () => {
    mockCtx = ctxWithRole("member");
    const res = await PATCH(patchRequest(), { params: Promise.resolve({ id: "t1" }) });
    expect(res.status).toBe(403);
  });
  // S-C2 option B: a percentage change needs PM or above; other fields keep the FIELD tier.
  test("a site_engineer changing the % is 403", async () => {
    mockCtx = ctxWithRole("site_engineer");
    const res = await PATCH(patchRequest({ completionPercentage: 40 }), { params: Promise.resolve({ id: "t1" }) });
    expect(res.status).toBe(403);
  });
  test("a pm changing the % is accepted", async () => {
    mockCtx = ctxWithRole("pm");
    const res = await PATCH(patchRequest({ completionPercentage: 40 }), { params: Promise.resolve({ id: "t1" }) });
    expect(res.status).toBe(200);
  });
  test("a site_engineer changing another field is accepted", async () => {
    mockCtx = ctxWithRole("site_engineer");
    const res = await PATCH(patchRequest({ title: "Pour slab" }), { params: Promise.resolve({ id: "t1" }) });
    expect(res.status).toBe(200);
  });
  test("a decimal % is refused with 400 even for a pm", async () => {
    mockCtx = ctxWithRole("pm");
    const res = await PATCH(patchRequest({ completionPercentage: 45.5 }), { params: Promise.resolve({ id: "t1" }) });
    expect(res.status).toBe(400);
  });
});
