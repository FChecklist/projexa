/// <reference types="bun-types" />
// 0.2.3: the public MoM PDF route says noindex on success AND on every error.
import { afterEach, describe, expect, test } from "bun:test";
import { GET } from "./route";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});
const call = (token: string) => GET(new Request("http://test/api/shared/mom/" + token + "/pdf"), { params: Promise.resolve({ token }) });
const NOINDEX = "noindex, nofollow";

describe("/api/shared/mom/[token]/pdf sends X-Robots-Tag", () => {
  test("success (200 PDF)", async () => {
    globalThis.fetch = (async () => new Response(new Uint8Array([37, 80, 68, 70]), { status: 200, headers: { "Content-Type": "application/pdf" } })) as unknown as typeof fetch;
    const res = await call("goodtoken1234");
    expect(res.status).toBe(200);
    expect(res.headers.get("x-robots-tag")).toBe(NOINDEX);
  });
  test("malformed token (400)", async () => {
    const res = await call("x");
    expect(res.status).toBe(400);
    expect(res.headers.get("x-robots-tag")).toBe(NOINDEX);
  });
  test("unknown token upstream (404)", async () => {
    globalThis.fetch = (async () => new Response("no", { status: 404 })) as unknown as typeof fetch;
    const res = await call("goodtoken1234");
    expect(res.status).toBe(404);
    expect(res.headers.get("x-robots-tag")).toBe(NOINDEX);
  });
  test("upstream failure (502) and network error (502)", async () => {
    globalThis.fetch = (async () => new Response("boom", { status: 500 })) as unknown as typeof fetch;
    const a = await call("goodtoken1234");
    expect(a.status).toBe(502);
    expect(a.headers.get("x-robots-tag")).toBe(NOINDEX);
    globalThis.fetch = (async () => {
      throw new Error("down");
    }) as unknown as typeof fetch;
    const b = await call("goodtoken1234");
    expect(b.status).toBe(502);
    expect(b.headers.get("x-robots-tag")).toBe(NOINDEX);
  });
});
