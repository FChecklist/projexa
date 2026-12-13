import { describe, expect, test } from "bun:test";
import { checkMilestonePatchBody } from "./milestone-patch-body";

describe("PATCH /api/milestones/[id] body check", () => {
  test("accepts a name, a real date, and a known status, and trims the name", () => {
    expect(checkMilestonePatchBody({ name: "  Foundation done ", targetDate: "2026-10-01", status: "completed" })).toEqual({
      ok: true,
      body: { name: "Foundation done", targetDate: "2026-10-01", status: "completed" },
    });
  });
  test("refuses any field the screens do not send", () => {
    expect(checkMilestonePatchBody({ name: "x", projectId: "p2" }).ok).toBe(false);
  });
  test("refuses a non-object body", () => {
    expect(checkMilestonePatchBody(null).ok).toBe(false);
    expect(checkMilestonePatchBody(["name"]).ok).toBe(false);
  });
  test("refuses a blank or over-long name", () => {
    expect(checkMilestonePatchBody({ name: "   " }).ok).toBe(false);
    expect(checkMilestonePatchBody({ name: "a".repeat(121) }).ok).toBe(false);
    expect(checkMilestonePatchBody({ name: 5 }).ok).toBe(false);
  });
  test("refuses a date that is not a real calendar date", () => {
    expect(checkMilestonePatchBody({ targetDate: "2026-02-30" }).ok).toBe(false);
    expect(checkMilestonePatchBody({ targetDate: "10/01/2026" }).ok).toBe(false);
  });
  test("refuses an unknown status", () => {
    expect(checkMilestonePatchBody({ status: "deleted" }).ok).toBe(false);
  });
  test("S-C2 NEW-1: description is accepted as text up to 2000 characters, refused otherwise", () => {
    expect(checkMilestonePatchBody({ description: "Pour the slab" })).toEqual({ ok: true, body: { description: "Pour the slab" } });
    expect(checkMilestonePatchBody({ description: "x".repeat(2001) }).ok).toBe(false);
    expect(checkMilestonePatchBody({ description: 42 }).ok).toBe(false);
  });
});
