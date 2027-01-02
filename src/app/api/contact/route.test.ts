/// <reference types="bun-types" />
// Project PRJX | v0.4.1 | Change CHG-PRJX-20261231-001 | 31 Dec 2026
// The public contact endpoint: bad bodies, the hidden trap field and the per-address limit.
import { beforeEach, describe, expect, mock, test } from "bun:test";
import { resetRateLimits } from "@/lib/rate-limit";

let stored: unknown[] = [];
class ContactRequestError extends Error {}
class ContactRequestLimitError extends Error {}
mock.module("@/lib/services/contact-service", () => ({
  submitContactRequest: async (body: unknown) => { stored.push(body); },
  ContactRequestError,
  ContactRequestLimitError,
}));

const { POST } = await import("./route");

const send = (body: string, ip = "10.0.0.1") =>
  POST(new Request("http://test/api/contact", { method: "POST", headers: { "x-real-ip": ip }, body }) as unknown as import("next/server").NextRequest);

beforeEach(() => { stored = []; resetRateLimits(); });

describe("POST /api/contact", () => {
  test("a body that is not a JSON object is a 400", async () => {
    for (const body of ["not json", "null", "[]"]) expect((await send(body)).status).toBe(400);
    expect(stored).toEqual([]);
  });

  test("the hidden field filled in: answered ok, nothing stored", async () => {
    expect((await send(JSON.stringify({ name: "a", email: "a@example.invalid", website: "x" }))).status).toBe(200);
    expect(stored).toEqual([]);
  });

  test("the sixth post from one address is refused; another address is not", async () => {
    const body = JSON.stringify({ name: "a", email: "a@example.invalid" });
    for (let i = 0; i < 5; i++) expect((await send(body)).status).toBe(200);
    expect((await send(body)).status).toBe(429);
    expect((await send(body, "10.0.0.2")).status).toBe(200);
  });
});
