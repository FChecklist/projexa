// PR 492 round 5 (audit A M1, m1). Every function in e2e/support that talks to the sync host (SYNC_BASE) must call the sync-target
// check first (requireSyncTargetConfirmed, K17). Also: the spec's SYNC_BASE must equal the URL the app ships, so the check cannot
// pass while the app writes somewhere else. Source-level checks (real-backend.ts imports Playwright, so it is read as text).
// Revert-checks: each matcher is also run on a copy with the check removed, and must report the offender.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..", "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");
const CHECK = "requireSyncTargetConfirmed(SYNC_BASE)";

// Split a source file into top-level function chunks (each starts at a "function" keyword at the start of a line).
function functionChunks(src: string): { name: string; body: string }[] {
  const parts = src.split(/\n(?=(?:export )?(?:async )?function )/);
  return parts.map((body) => {
    const m = /^(?:export )?(?:async )?function (\w+)/.exec(body);
    return { name: m ? m[1] : "", body };
  });
}

// Names of functions that touch SYNC_BASE (fetch or the name openLaptop) but do NOT call the check.
export function syncFunctionsWithoutCheck(src: string): string[] {
  return functionChunks(src)
    .filter((c) => c.name && (c.body.includes("${SYNC_BASE}") || c.name === "openLaptop" || c.name === "serverCall"))
    .filter((c) => !c.body.includes(CHECK))
    .map((c) => c.name);
}

describe("every e2e support path to the sync host runs the sync check (round 5 M1)", () => {
  const rb = read("e2e/support/real-backend.ts");
  test("real-backend.ts: no sync-host function lacks the check", () => {
    expect(syncFunctionsWithoutCheck(rb)).toEqual([]);
  });
  test("openLaptop and serverCall both call the check", () => {
    const names = functionChunks(rb).filter((c) => c.body.includes(CHECK)).map((c) => c.name);
    expect(names).toContain("openLaptop");
    expect(names).toContain("serverCall");
  });
  test("revert-check: removing the check from openLaptop and serverCall is reported", () => {
    const reverted = rb.split(CHECK).join("/* removed */");
    expect(syncFunctionsWithoutCheck(reverted)).toEqual(expect.arrayContaining(["openLaptop", "serverCall"]));
  });
  test("revert-check: a NEW sync-host function without the check is reported", () => {
    const added = rb + "\nexport async function rogueSync() {\n  await fetch(`${SYNC_BASE}/x`);\n}\n";
    expect(syncFunctionsWithoutCheck(added)).toContain("rogueSync");
  });
});

describe("the spec's sync host is the host the app ships (round 5 m1)", () => {
  test("real-backend.ts SYNC_BASE equals src/lib/local-first/sync-client.ts SYNC_BASE_URL", () => {
    const spec = /SYNC_BASE\s*=\s*"([^"]+)"/.exec(read("e2e/support/real-backend.ts"))?.[1];
    const app = /SYNC_BASE_URL\s*=\s*"([^"]+)"/.exec(read("src/lib/local-first/sync-client.ts"))?.[1];
    expect(spec).toBeDefined();
    expect(app).toBeDefined();
    expect(spec).toBe(app as string);
  });
  test("revert-check: a different host in the spec is detected", () => {
    const spec = read("e2e/support/real-backend.ts").replace("pcrjmlpuqsbocqfwoxod", "aaaaaaaaaaaaaaaaaaaa");
    const app = /SYNC_BASE_URL\s*=\s*"([^"]+)"/.exec(read("src/lib/local-first/sync-client.ts"))?.[1];
    expect(/SYNC_BASE\s*=\s*"([^"]+)"/.exec(spec)?.[1]).not.toBe(app as string);
  });
});
