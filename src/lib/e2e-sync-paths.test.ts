// PR 492 round 5 and round 6 (audit A M1). Every e2e file that writes to or reads from a Supabase project directly must
// name its refs in a refusal (requireConfirmedRefs, K17) or call the sync check (requireSyncTargetConfirmed). Checks run
// on comment-stripped source, so a commented-out call does not count. Plain English: a spec that reaches a real project
// cannot pass unless the owner has confirmed that project. Revert-checks: each matcher is also run on a copy with the
// guard removed, and must report the offender.
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = join(import.meta.dir, "..", "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");

// Comments are removed before any check. "//" counts as a comment only at the start of a line or after whitespace,
// so "https://" inside a string is left alone.
export function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/[^\n]*/g, "$1");
}

// Top-level function chunks (each starts at a "function" keyword at the start of a line).
function functionChunks(src: string): { name: string; body: string }[] {
  return src.split(/\n(?=(?:export )?(?:async )?function )/).map((body) => {
    const m = /^(?:export )?(?:async )?function (\w+)/.exec(body);
    return { name: m ? m[1] : "", body: stripComments(body) };
  });
}

const SYNC_CHECK = "requireSyncTargetConfirmed(SYNC_BASE)";
const MARKER = /pcrjmlpuqsbocqfwoxod|evpckeuxgvahguwsaeul|api\.supabase\.com/;
const REAL_CALL = /fetch\(|\.request\.(post|get|put|delete|patch)\(|serverCall\(|api\.supabase\.com/;
const GUARD = /requireConfirmedRefs\(|requireSyncTargetConfirmed\(/;

// Names of functions that touch the sync host (SYNC_BASE in a fetch, or openLaptop/serverCall by name) without the sync check.
export function syncFunctionsWithoutCheck(src: string): string[] {
  return functionChunks(src)
    .filter((c) => c.name && (c.body.includes("${SYNC_BASE}") || c.name === "openLaptop" || c.name === "serverCall"))
    .filter((c) => !c.body.includes(SYNC_CHECK))
    .map((c) => c.name);
}

// Files that reach a real project (a marker plus a real call) without a guard. Route-stub files (no real call) are not listed.
export function unguardedRealWriters(files: { name: string; src: string }[]): string[] {
  return files
    .filter((f) => {
      // a call to localhost is a local stub, not a real project (boq-local.ts fetches its local session server this way)
      const code = stripComments(f.src).split("\n").filter((l) => !/localhost/.test(l)).join("\n");
      return MARKER.test(code) && REAL_CALL.test(code) && !GUARD.test(code);
    })
    .map((f) => f.name);
}

function e2eFiles(): { name: string; src: string }[] {
  const dirs = [join(ROOT, "e2e"), join(ROOT, "e2e", "support")];
  const out: { name: string; src: string }[] = [];
  for (const d of dirs) {
    for (const f of readdirSync(d)) {
      if (!f.endsWith(".ts")) continue;
      out.push({ name: relative(ROOT, join(d, f)).replace(/\\/g, "/"), src: readFileSync(join(d, f), "utf8") });
    }
  }
  for (const f of readdirSync(ROOT)) {
    if (/^playwright.*\.config\.ts$/.test(f)) out.push({ name: f, src: readFileSync(join(ROOT, f), "utf8") });
  }
  return out;
}

describe("every e2e file that reaches a real Supabase project is guarded (round 6 M1)", () => {
  test("no e2e, support or config file reaches a real project without requireConfirmedRefs or the sync check", () => {
    expect(unguardedRealWriters(e2eFiles())).toEqual([]);
  });
  test("revert-check: removing the guard from ai-link-mint is reported", () => {
    const src = read("e2e/ai-link-mint.spec.ts");
    const reverted = src.split("\n").filter((l) => !l.includes("requireConfirmedRefs([")).join("\n");
    expect(unguardedRealWriters([{ name: "e2e/ai-link-mint.spec.ts", src: reverted }])).toEqual(["e2e/ai-link-mint.spec.ts"]);
  });
  test("a marker only in a comment does not count as reaching a project", () => {
    const src = "// pcrjmlpuqsbocqfwoxod\nawait fetch(\"https://example.test\");\n";
    expect(unguardedRealWriters([{ name: "x.ts", src }])).toEqual([]);
  });
  test("a route-stub file with the ref but no real call is not listed", () => {
    const src = "const AWL = \"https://pcrjmlpuqsbocqfwoxod.supabase.co/functions/v1/ai-work-link\";\nawait page.route(AWL, (r) => r.fulfill({}));\n";
    expect(unguardedRealWriters([{ name: "stub.ts", src }])).toEqual([]);
  });
});

describe("every path to the sync host runs the sync check (round 5 M1; comments stripped, round 6 m3)", () => {
  const rb = read("e2e/support/real-backend.ts");
  test("real-backend.ts: no sync-host function lacks the check", () => {
    expect(syncFunctionsWithoutCheck(rb)).toEqual([]);
  });
  test("openLaptop and serverCall both call the check", () => {
    const names = functionChunks(rb).filter((c) => c.body.includes(SYNC_CHECK)).map((c) => c.name);
    expect(names).toContain("openLaptop");
    expect(names).toContain("serverCall");
  });
  test("revert-check: removing the check from openLaptop and serverCall is reported", () => {
    const reverted = rb.split(SYNC_CHECK).join("/* removed */");
    expect(syncFunctionsWithoutCheck(reverted)).toEqual(expect.arrayContaining(["openLaptop", "serverCall"]));
  });
  test("revert-check: a COMMENTED-OUT check does not count", () => {
    const commented = rb.split(SYNC_CHECK).join("// " + SYNC_CHECK);
    expect(syncFunctionsWithoutCheck(commented)).toEqual(expect.arrayContaining(["openLaptop", "serverCall"]));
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
    expect(spec).toBe(app as string);
  });
  test("revert-check: a different host in the spec is detected", () => {
    const spec = read("e2e/support/real-backend.ts").replace("pcrjmlpuqsbocqfwoxod", "aaaaaaaaaaaaaaaaaaaa");
    const app = /SYNC_BASE_URL\s*=\s*"([^"]+)"/.exec(read("src/lib/local-first/sync-client.ts"))?.[1];
    expect(/SYNC_BASE\s*=\s*"([^"]+)"/.exec(spec)?.[1]).not.toBe(app as string);
  });
});
