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

// MOM5: the generate-intelligence request must be ABORTED before the "Generate AI Summary" click.
// A route.continue() or route.fulfill() there would let the AI provider receive empty minutes.
export function momAbortsAiRequest(src: string): boolean {
  const handler = /page\.route\(\s*"\*\*\/generate-intelligence"\s*,\s*\(route\)\s*=>\s*route\.abort\(\)\s*\)/;
  const match = handler.exec(src);
  if (!match) return false;
  const clickAt = src.indexOf("Generate AI Summary");
  return clickAt > match.index;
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

  // public/version.json is deliberately NOT pinned here (audit B2). The mismatch with 0.3.1 is documented in
  // CHANGELOG.md (0.3.1 section) and in the PR 492 body; the owner decides the version bump (PATCH or MINOR).
  test("CHANGELOG 0.3.1 documents why public/version.json is not yet 0.3.1", () => {
    expect(read("CHANGELOG.md")).toMatch(/public\/version\.json[^\n]*0\.3\.0[^\n]*until this is deployed/);
  });
});

describe("PR 492 wording: no 'live rerun' claim (no live run is attached to this PR)", () => {
  test("CHANGELOG does not call the work a live rerun", () => {
    expect(read("CHANGELOG.md")).not.toMatch(/live rerun/i);
  });
  test("results doc heading says no live run is attached", () => {
    const doc = read("docs/GUIDED_ERRORS_LIVE_RESULTS.md");
    expect(doc).not.toMatch(/rerun 13 dec 2026/i);
    expect(doc).toMatch(/no live run attached to this PR/i);
  });
});

describe("PR 492 MOM5: the AI request is aborted, not continued (MAJOR 2)", () => {
  const src = read("e2e/guided-g3-moms-schedule.spec.ts");
  test("the real MOM5 spec aborts generate-intelligence before the click", () => {
    expect(momAbortsAiRequest(src)).toBe(true);
  });
  test("revert-check: a route.continue() handler is rejected", () => {
    const reverted = src.replace(/route\.abort\(\)/, "route.continue()");
    expect(momAbortsAiRequest(reverted)).toBe(false);
  });
  test("revert-check: a handler placed after the click is rejected", () => {
    const moved = `page.getByRole("button", { name: /Generate AI Summary/ }).click();\npage.route("**/generate-intelligence", (route) => route.abort());`;
    expect(momAbortsAiRequest(moved)).toBe(false);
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
