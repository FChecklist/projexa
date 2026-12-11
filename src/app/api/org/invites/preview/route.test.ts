/// <reference types="bun-types" />
// 0.2.3: the invite preview route says noindex on success AND on every error.
import { describe, expect, test, mock } from "bun:test";

type Rpc = { data: unknown; error: { code?: string } | null } | "throw";
let rpcResult: Rpc = { data: null, error: null };
let clientThrows = false;

mock.module("@/lib/supabase/server", () => ({
  createClient: async () => {
    if (clientThrows) throw new Error("no client");
    return {
      rpc: async () => {
        if (rpcResult === "throw") throw new Error("rpc down");
        return rpcResult;
      },
    };
  },
}));

const { GET } = await import("./route");
const call = (qs: string) => GET(new Request("http://test/api/org/invites/preview" + qs));
const NOINDEX = "noindex, nofollow";

describe("/api/org/invites/preview sends X-Robots-Tag", () => {
  test("success (200)", async () => {
    clientThrows = false;
    rpcResult = { data: [{ org_name: "Acme", role: "member" }], error: null };
    const res = await call("?token=abc12345");
    expect(res.status).toBe(200);
    expect(res.headers.get("x-robots-tag")).toBe(NOINDEX);
  });
  test("missing token (400)", async () => {
    const res = await call("");
    expect(res.status).toBe(400);
    expect(res.headers.get("x-robots-tag")).toBe(NOINDEX);
  });
  test("unknown token (404) and bad-shape token (404)", async () => {
    clientThrows = false;
    rpcResult = { data: [], error: null };
    const a = await call("?token=abc12345");
    expect(a.status).toBe(404);
    expect(a.headers.get("x-robots-tag")).toBe(NOINDEX);
    rpcResult = { data: null, error: { code: "22P02" } };
    const b = await call("?token=not-a-uuid");
    expect(b.status).toBe(404);
    expect(b.headers.get("x-robots-tag")).toBe(NOINDEX);
  });
  test("database error and thrown client (503)", async () => {
    clientThrows = false;
    rpcResult = { data: null, error: { code: "XX000" } };
    const a = await call("?token=abc12345");
    expect(a.status).toBe(503);
    expect(a.headers.get("x-robots-tag")).toBe(NOINDEX);
    clientThrows = true;
    const b = await call("?token=abc12345");
    expect(b.status).toBe(503);
    expect(b.headers.get("x-robots-tag")).toBe(NOINDEX);
  });
});
