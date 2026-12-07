/// <reference types="bun-types" />
// Closure test for the numeric-name 500 found in the 7 Dec 2026 live UAT.
// POST /api/projects with a non-text or blank name must return 400 naming the
// field, and must NOT reach VERIDIAN. A valid name must reach VERIDIAN once.
import { describe, expect, test, mock, beforeEach } from "bun:test";
import { NextRequest } from "next/server";

let upstreamCalls: Array<{ path: string; body: unknown }>;
let upstreamResult: unknown;

mock.module("@/lib/supabase/auth-guard", () => ({
  requireAuth: async () => ({ response: undefined, organizationId: "org-test", userId: "u-test" }),
}));

mock.module("@/lib/veridian-client", () => ({
  callVeridian: async (path: string, opts: { body?: unknown }) => {
    upstreamCalls.push({ path, body: opts.body });
    return upstreamResult;
  },
  VeridianApiError: class VeridianApiError extends Error {
    status = 500;
    code: string | null = null;
  },
}));

mock.module("next/cache", () => ({
  revalidateTag: () => {},
}));

const { POST } = await import("./route");

function postJson(body: unknown): NextRequest {
  return new NextRequest("http://localhost/api/projects", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  upstreamCalls = [];
  upstreamResult = { id: "p-1", name: "Villa" };
});

describe("POST /api/projects name validation", () => {
  test("numeric name is refused with 400 and never reaches VERIDIAN", async () => {
    const res = await POST(postJson({ name: 12345 }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe("name is required");
    expect(upstreamCalls.length).toBe(0);
  });

  test("blank and whitespace-only name refused with 400", async () => {
    for (const name of ["", "   "]) {
      upstreamCalls = [];
      const res = await POST(postJson({ name }));
      expect(res.status).toBe(400);
      expect(upstreamCalls.length).toBe(0);
    }
  });

  test("missing name and malformed JSON refused with 400", async () => {
    expect((await POST(postJson({}))).status).toBe(400);
    expect((await POST(postJson("{not json"))).status).toBe(400);
    expect(upstreamCalls.length).toBe(0);
  });

  test("valid name is forwarded once and returns 201", async () => {
    const res = await POST(postJson({ name: "Villa 21" }));
    expect(res.status).toBe(201);
    expect(upstreamCalls.length).toBe(1);
    expect(upstreamCalls[0].path).toBe("/projects");
    expect((upstreamCalls[0].body as { name: string }).name).toBe("Villa 21");
  });
});
