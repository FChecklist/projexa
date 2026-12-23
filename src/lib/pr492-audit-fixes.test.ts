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

// Round 4: comments are removed before any check, so a commented-out line cannot satisfy it. A "//" counts as a comment only
// when it starts a line or follows whitespace, so "https://" inside a string is left alone.
export function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/[^\n]*/g, "$1");
}

// MOM5: every route handler for generate-intelligence (page.route or context.route; a string, glob or regex pattern) must ANSWER
// the request (route.fulfill or route.abort), placed before the Generate AI Summary click, and must never route.continue() it.
// Comments are removed first. A route handler is a match of ".route(" whose pattern text mentions generate-intelligence; its
// handler body is read up to the next ".route(" or the end of the file.
export function momNeverReachesProvider(raw: string): boolean {
  const src = stripComments(raw);
  const clickAt = src.indexOf("Generate AI Summary");
  const starts = [...src.matchAll(/\.route\(\s*(?:"[^"]*generate-intelligence[^"]*"|'[^']*generate-intelligence[^']*'|\/[^/\n]*generate-intelligence[^/\n]*\/|\x60[^\x60]*generate-intelligence[^\x60]*\x60)/g)].map((m) => m.index ?? -1);
  if (starts.length === 0) return false;
  return starts.every((at) => {
    const next = src.indexOf(".route(", at + 1);
    const body = src.slice(at, next === -1 ? src.length : next);
    return clickAt > at && /route\.(abort|fulfill)\(/.test(body) && !/route\.continue\(/.test(body);
  });
}

export function hasDueBeforeStartSubmitGuard(src: string): boolean {
  const block = /useCheckedSubmit\(\s*submit\s*,\s*\(\)\s*=>\s*\{([\s\S]*?)\n\s*\}\);/.exec(src);
  if (!block) return false;
  const body = block[1];
  return /!isMilestone\s*&&\s*due\s*&&\s*start\s*&&\s*due\s*<\s*start/.test(body) && /fault\(\s*"TASK_DATES_ORDER"/.test(body);
}

// OD-11 (CHG-PRJX-20261223-OD11, 23 Dec 2026): the next release on top of 0.3.1 is the
// minor bump 0.4.0 (a new feature: master-list dropdowns). The rule this test guards is
// unchanged -- package.json must match the top CHANGELOG heading -- only the number moved,
// and the 0.3.1 entry is still in CHANGELOG.md below it (asserted).
describe("PR 492 version rule (package.json matches the top CHANGELOG heading; 0.3.1 stays recorded below 0.4.0)", () => {
  test("package.json version matches the top CHANGELOG heading (0.4.0)", () => {
    const pkg = JSON.parse(read("package.json")) as { version: string };
    const top = /^## (\d+\.\d+\.\d+)\b/m.exec(read("CHANGELOG.md"));
    expect(top?.[1]).toBe("0.4.0");
    expect(pkg.version).toBe("0.4.0");
    expect(read("CHANGELOG.md")).toMatch(/^## 0\.3\.1 /m);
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
describe("PR 492 G1 laptop spec: the sync target and the site guard run before any outbox write", () => {
  const spec = read("e2e/guided-g1-boq-laptop.spec.ts");
  // Positions in the comment-free source: the sync check, then openLaptop, then the site guard, then the first test.
  const order = (src: string) => {
    const code = stripComments(src);
    const syncAt = code.indexOf("requireSyncTargetConfirmed(SYNC_BASE);");
    const openAt = code.indexOf("A = await openLaptop(browser");
    const siteAt = code.indexOf("await guardWrite(A.context.request, requireAudit37BaseUrl());");
    const firstWriteAt = code.indexOf('test("L-01');
    return syncAt > 0 && openAt > syncAt && siteAt > openAt && firstWriteAt > siteAt;
  };
  test("the laptop spec checks the sync target, opens the laptop, then runs the site guard, all before the first test", () => {
    expect(order(spec)).toBe(true);
  });
  test("revert-check: without the sync call the order check is false", () => {
    expect(order(spec.replace("requireSyncTargetConfirmed(SYNC_BASE);", ""))).toBe(false);
  });
  test("revert-check: a commented-out site guard does not count (comments are stripped)", () => {
    const commented = spec.replace("await guardWrite(A.context.request, requireAudit37BaseUrl());", "// await guardWrite(A.context.request, requireAudit37BaseUrl());");
    expect(order(commented)).toBe(false);
  });
});

// Round 4: the MOM5 check also covers context.route, glob and regex patterns, and ignores commented-out code.
describe("PR 492 MOM5 widened (round 4): every route form on generate-intelligence", () => {
  const src = read("e2e/guided-g3-moms-schedule.spec.ts");
  test("a context.route continue() AFTER the click is rejected", () => {
    expect(momNeverReachesProvider(src + `\ncontext.route("**/generate-intelligence", (route) => route.continue());`)).toBe(false);
  });
  test("a regex-pattern continue() after the click is rejected", () => {
    expect(momNeverReachesProvider(src + `\npage.route(/generate-intelligence/, (route) => route.continue());`)).toBe(false);
  });
  test("a commented-out abort handler does not satisfy the check", () => {
    const onlyComment = src.replace(/page\.route\(\s*"\*\*\/generate-intelligence"[\s\S]*?\);/, "// page.route(\"**/generate-intelligence\", (route) => route.abort());");
    expect(momNeverReachesProvider(onlyComment)).toBe(false);
  });
});
