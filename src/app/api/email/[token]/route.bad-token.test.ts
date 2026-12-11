/// <reference types="bun-types" />
// 0.2.3: a bad token is a 4xx with a short JSON error -- never a 500 -- and every answer says noindex.
import { describe, expect, test, mock } from "bun:test";
import type { ConsumeResult } from "@/lib/services/email-token-service";

let previewResult: ConsumeResult | "throw" = { ok: false, reason: "not_found" };
let consumeResult: ConsumeResult | "throw" = { ok: false, reason: "not_found" };
let dbThrows = false;
let previewCalls = 0;

mock.module("@/lib/services/email-token-service", () => ({
  previewEmailActionToken: async () => {
    previewCalls++;
    if (previewResult === "throw") throw new Error("db down");
    return previewResult;
  },
  consumeEmailActionToken: async () => {
    if (consumeResult === "throw") throw new Error("db down");
    return consumeResult;
  },
  applyOneClickAction: async () => {},
}));

mock.module("@/lib/db", () => ({
  db: {
    insert: () => ({
      values: () => (dbThrows ? Promise.reject(new Error("audit write failed")) : Promise.resolve()),
    }),
  },
  securityAuditLog: {},
}));

const { GET, POST } = await import("./route");

type Req = import("next/server").NextRequest;
function call(handler: typeof GET, token: string, accept?: string) {
  return handler(new Request("http://test/api/email/" + token, { method: handler === POST ? "POST" : "GET", headers: accept ? { accept } : {} }) as unknown as Req, {
    params: Promise.resolve({ token }),
  });
}

describe("(b) a bad token is 4xx with a short JSON error, not a 500", () => {
  test("malformed (too short, bad characters): 400 JSON, and the database is never asked", async () => {
    previewCalls = 0;
    for (const token of ["x", "a b c d e f g h", "tok%00en-with-nul-bytes", "<script>alert(1)</script>"]) {
      for (const handler of [GET, POST]) {
        const res = await call(handler, token);
        expect(res.status).toBe(400);
        expect(res.headers.get("content-type")).toContain("application/json");
        expect(typeof (await res.json()).error).toBe("string");
      }
    }
    expect(previewCalls).toBe(0);
  });

  test("unknown / used / expired: 404 JSON", async () => {
    for (const reason of ["not_found", "already_used", "expired"] as const) {
      previewResult = { ok: false, reason };
      consumeResult = { ok: false, reason };
      for (const handler of [GET, POST]) {
        const res = await call(handler, "tok-abcdefgh");
        expect(res.status).toBe(404);
        expect(res.headers.get("content-type")).toContain("application/json");
        expect((await res.json()).error.length).toBeGreaterThan(5);
      }
    }
  });

  test("the audit-log write failing on a refused token no longer turns it into a 500", async () => {
    consumeResult = { ok: false, reason: "not_found" };
    dbThrows = true;
    try {
      expect((await call(POST, "tok-abcdefgh")).status).toBe(404);
    } finally {
      dbThrows = false;
    }
  });

  test("a database failure on the lookup is a 503 JSON, not a bare 500", async () => {
    previewResult = "throw";
    consumeResult = "throw";
    expect((await call(GET, "tok-abcdefgh")).status).toBe(503);
    expect((await call(POST, "tok-abcdefgh")).status).toBe(503);
  });

  test("a browser (Accept: text/html) still sees the readable page, with the same 404", async () => {
    previewResult = { ok: false, reason: "expired" };
    const res = await call(GET, "tok-abcdefgh", "text/html,application/xhtml+xml");
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toContain("text/html");
  });
});

describe("(a) every response of this token route says noindex", () => {
  test("confirm page, done page, invalid page, malformed and failure answers", async () => {
    previewResult = { ok: true, todoId: "t", action: "mark_done" };
    consumeResult = { ok: true, todoId: "t", action: "mark_done" };
    const answers = [await call(GET, "tok-abcdefgh"), await call(POST, "tok-abcdefgh"), await call(GET, "x")];
    previewResult = { ok: false, reason: "not_found" };
    answers.push(await call(GET, "tok-abcdefgh"), await call(GET, "tok-abcdefgh", "text/html"));
    previewResult = "throw";
    answers.push(await call(GET, "tok-abcdefgh"));
    expect(answers.map((r) => r.status)).toEqual([200, 200, 400, 404, 404, 503]);
    for (const r of answers) expect(r.headers.get("x-robots-tag")).toBe("noindex, nofollow");
  });
});
