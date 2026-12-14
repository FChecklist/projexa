// Project PRJX, version 0.3.1 (PR 492). Change ID CHG-PRJX-20261213-492.
// Date: 14 Dec 2026. Purpose: tests that fail if an audit fix for PR 492 is reverted.
// Plain English: these checks read the repo files directly, so a future edit that
// brings back the wrong version number, the "live rerun" wording, or the MOM5 AI call
// will turn the test red before the PR can be merged.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..", "..");
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");

describe("PR 492 version rule (owner decision, 0.3.1 on package.json and CHANGELOG only)", () => {
  test("package.json version matches the top CHANGELOG heading (0.3.1)", () => {
    const pkg = JSON.parse(read("package.json")) as { version: string };
    // The first "## x.y.z" heading in the changelog is the release this PR ships.
    const top = /^## (\d+\.\d+\.\d+)\b/m.exec(read("CHANGELOG.md"));
    expect(top?.[1]).toBe("0.3.1");
    expect(pkg.version).toBe("0.3.1");
  });

  test("served public/version.json stays at the live release (0.3.0) until release", () => {
    // Plain English: the file the public site serves must not claim 0.3.1 before it is deployed.
    const vj = JSON.parse(read("public/version.json")) as { version: string; changes: { version: string }[] };
    expect(vj.version).toBe("0.3.0");
    expect(vj.changes.some((c) => c.version === "0.3.1")).toBe(false);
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

describe("PR 492 MOM5 guard: the Generate AI Summary click never reaches the AI provider", () => {
  const src = read("e2e/guided-g3-moms-schedule.spec.ts");
  test("the generate-intelligence request is aborted before the click", () => {
    const abortAt = src.indexOf('page.route("**/generate-intelligence"');
    const clickAt = src.indexOf("Generate AI Summary");
    expect(abortAt).toBeGreaterThan(-1);
    expect(clickAt).toBeGreaterThan(abortAt);
  });
});

describe("PR 492 SCH1 is quarantined, not silently passing", () => {
  test("SCH1 uses test.fixme while the Save defect is open", () => {
    expect(read("e2e/guided-g3-moms-schedule.spec.ts")).toMatch(/test\.fixme\(\s*"SCH1/);
  });
});
