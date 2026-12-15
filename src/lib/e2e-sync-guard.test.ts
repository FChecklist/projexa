// PR 492 round 4 (audit A M1). The laptop specs' OUTBOX writes go to the sync function (projexa-sync) on a Supabase host, which the
// site checks never look at. This guard refuses a sync target unless the owner names its ref in AUDIT37_SYNC_CONFIRMED_REF.
// Plain English: by default nothing is confirmed, so the laptop spec refuses to start. Each test passes an explicit env object, so
// the runner's own environment cannot change the result.
import { describe, expect, test } from "bun:test";
import { CONFIRMED_SYNC_REFS_IN_CODE, requireSyncTargetConfirmed, SYNC_CONFIRMED_ENV, syncRefOf } from "../../e2e/support/write-guard";

// A clearly fake ref: this file tests the MECHANISM, it must not read as the owner confirming any real project (round 5 m2).
const SYNC = "https://fakeprojectref000.supabase.co/functions/v1/projexa-sync";

describe("sync target guard (K17: owner confirmation pending)", () => {
  test("the in-code allow-list of sync refs is EMPTY", () => {
    expect(CONFIRMED_SYNC_REFS_IN_CODE.length).toBe(0);
  });
  test("with nothing set, the sync target is refused with the K17 message", () => {
    expect(() => requireSyncTargetConfirmed(SYNC, {})).toThrow(/not owner-confirmed, see K17/);
  });
  test("a blank confirmation is refused too", () => {
    expect(() => requireSyncTargetConfirmed(SYNC, { [SYNC_CONFIRMED_ENV]: "   " })).toThrow(/not owner-confirmed/);
  });
  test("a DIFFERENT ref than the one the owner named is refused", () => {
    expect(() => requireSyncTargetConfirmed(SYNC, { [SYNC_CONFIRMED_ENV]: "abcdefghijklmnop" })).toThrow(/is not the owner-confirmed ref/);
  });
  test("the ref the owner names is accepted", () => {
    expect(requireSyncTargetConfirmed(SYNC, { [SYNC_CONFIRMED_ENV]: "fakeprojectref000" })).toBe("fakeprojectref000");
  });
  test("a URL that is not a Supabase function URL is refused even when a ref is named", () => {
    expect(() => requireSyncTargetConfirmed("https://evil.example/functions/v1/projexa-sync", { [SYNC_CONFIRMED_ENV]: "x" })).toThrow(/not a projexa-sync/);
    expect(syncRefOf("https://evil.example/functions/v1/projexa-sync")).toBeNull();
  });
  test("revert-check: the ref is read from the URL, not taken from the env alone", () => {
    expect(syncRefOf(SYNC)).toBe("fakeprojectref000");
  });
});
