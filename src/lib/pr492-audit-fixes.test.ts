// Project PRJX, version 0.3.1 (PR 492). Change ID CHG-PRJX-20261213-492.
// Date: 14 Dec 2026. Purpose: CI tests that fail if an audit fix for PR 492 is reverted.
// Plain English: each check below reads the real repo file. Each matcher is also run on a
// "reverted" sample, so the test proves the matcher really rejects the bad version
// (a revert-check that runs on every CI run, without editing any file).
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..", "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");

// MOM5: the generate-intelligence request is ANSWERED by the spec (route.fulfill or route.abort) and never continued to the
// real AI provider. A route.continue() there would send empty minutes to the provider.
export function momNeverReachesProvider(src: string): boolean {
  // EVERY generate-intelligence handler in the file is checked (round 3): a route.continue() registered anywhere, including after
  // the click, fails. Each handler must be placed before the click and must answer (fulfill or abort), never continue.
  const clickAt = src.indexOf("Generate AI Summary");
  const handlers = [...src.matchAll(/page\.route\(\s*"\*\*\/generate-intelligence"/g)].map((m) => m.index ?? -1);
  if (handlers.length === 0) return false;
  return handlers.every((at) => {
    const window = src.slice(at, at + 400);
    return clickAt > at && /route\.(abort|fulfill)\(/.test(window) && !/route\.continue\(/.test(window);
  });
}

// SCH1 / K14: the submit-time "due date before start date" rule must stay in the component
// (ScheduleTaskCreateClient.tsx, the checked submit block). Removing the block fails this check.
export function hasDueBeforeStartSubmitGuard(src: string): boolean {
  const block = /useCheckedSubmit\(\s*submit\s*,\s*\(\)\s*=>\s*\{([\s\S]*?)\n\s*\}\);/.exec(src);
  if (!block) return false;
  const body = block[1];
  return /!isMilestone\s*&&\s*due\s*&&\s*start\s*&&\s*due\s*<\s*start/.test(body) && /fault\(\s*"TASK_DATES_ORDER"/.test(body);
}

describe("PR 492 version rule (owner decision, 0.3.1 on package.json and CHANGELOG only)", () => {
  test("package.json version matches the top CHANGELOG heading (0.3.1)", () => {
    const pkg = JSON.parse(read("package.json")) as { version: string };
    const top = /^## (\d+\.\d+\.\d+)\b/m.exec(read("CHANGELOG.md"));
    expect(top?.[1]).toBe("0.3.1");
    expect(pkg.version).toBe("0.3.1");
  });

});

describe("PR 492 wording: no 'live rerun' claim (no live run is attached to this PR)", () => {
  test("CHANGELOG does not call the work a live rerun", () => {
    expect(read("CHANGELOG.md")).not.toMatch(/live rerun/i);
  });
});

describe("PR 492 MOM5: the AI provider is never reached (MAJOR 2, round 2 A-M1)", () => {
  const src = read("e2e/guided-g3-moms-schedule.spec.ts");
  test("the real MOM5 spec answers generate-intelligence (never continues) before the click", () => {
    expect(momNeverReachesProvider(src)).toBe(true);
  });
  test("the MOM5 spec expects the MOM_NO_MINUTES guide by id", () => {
    expect(src).toMatch(/mom-no-minutes-to-summarise/);
  });
  test("revert-check: a route.continue() handler is rejected", () => {
    const reverted = src.replace(/route\.fulfill\(\{ status: 400/, "route.continue({ status: 400");
    expect(momNeverReachesProvider(reverted)).toBe(false);
  });
  test("revert-check: a route.continue() registered AFTER the click is rejected", () => {
    const withLate = src + `\npage.route("**/generate-intelligence", (route) => route.continue());`;
    expect(momNeverReachesProvider(withLate)).toBe(false);
  });
  test("revert-check: a handler placed after the click is rejected", () => {
    const moved = `page.getByRole("button", { name: /Generate AI Summary/ }).click();\npage.route("**/generate-intelligence", (route) => route.abort());`;
    expect(momNeverReachesProvider(moved)).toBe(false);
  });
});

describe("PR 492 SCH1 / K14: the due-before-start rule is asserted in CI (MAJOR 1)", () => {
  const comp = read("src/components/ScheduleTaskCreateClient.tsx");
  test("the submit-time due-before-start check is present in ScheduleTaskCreateClient.tsx", () => {
    expect(hasDueBeforeStartSubmitGuard(comp)).toBe(true);
  });
  test("revert-check: the check removed from the submit block is rejected", () => {
    // Remove the check's block from the real source; the matcher must then say "no guard".
    const reverted = comp.replace(/if \(!isMilestone && due && start && due < start\) \{[\s\S]*?\n\s*\}\n/, "");
    expect(hasDueBeforeStartSubmitGuard(reverted)).toBe(false);
  });
  test("the SCH1 spec names the open defect K14, and K14 is recorded in KNOWN_ISSUES", () => {
    // The e2e quarantine itself is not pinned here (no fixme string check): the defect ID is the link.
    const spec = read("e2e/guided-g3-moms-schedule.spec.ts");
    expect(spec).toMatch(/\bK14\b/);
    const known = read("docs/KNOWN_ISSUES.md");
    expect(known).toMatch(/\|\s*K14\s*\|/);
  });
});

// Round 3 (minor): the guarded fixture must clear its per-test guard after every test, and must patch newContext once per
// browser, so wrappers cannot nest. This is a source-level guard (the fixture itself runs only in Playwright). Revert-check:
// removing the finally clause or the once-per-browser set makes this test fail.
describe("PR 492 guarded fixture: no nested newContext wrappers, guard cleared after each test", () => {
  const fixture = read("e2e/support/guarded-test.ts");
  test("the guard is cleared in a finally after every test", () => {
    expect(fixture).toMatch(/finally \{\s*currentEnsure = null;\s*\}/);
  });
  test("newContext is patched once per browser (WeakSet guard)", () => {
    expect(fixture).toMatch(/patchedBrowsers\.has\(browser\)\) return;/);
  });
  test("revert-check: a fixture without the finally clause is rejected", () => {
    const reverted = fixture.replace(/finally \{\s*currentEnsure = null;\s*\}/, "");
    expect(/finally \{\s*currentEnsure = null;\s*\}/.test(reverted)).toBe(false);
  });
});

// PR 492 round 3 (audit B1): the G1 laptop spec writes through the outbox, which the /api/** route guard never sees, so it must
// call guardWrite itself, after sign-in and before the first write. Revert-check: removing that call makes this test fail.
describe("PR 492 G1 laptop spec: guardWrite runs before any outbox write", () => {
  const spec = read("e2e/guided-g1-boq-laptop.spec.ts");
  const guardedBeforeWrite = (src: string) => {
    const guardAt = src.indexOf("await guardWrite(A.context.request, requireAudit37BaseUrl());");
    const openAt = src.indexOf("A = await openLaptop(browser");
    const firstWriteAt = src.indexOf("test(\"L-01");
    return guardAt > openAt && guardAt > 0 && guardAt < firstWriteAt;
  };
  test("the laptop spec calls guardWrite after openLaptop and before its first test", () => {
    expect(guardedBeforeWrite(spec)).toBe(true);
  });
  test("revert-check: without the guardWrite call the check is false", () => {
    const reverted = spec.replace("await guardWrite(A.context.request, requireAudit37BaseUrl());", "");
    expect(guardedBeforeWrite(reverted)).toBe(false);
  });
});
