// Fails if any guided spec imports `test` straight from @playwright/test. Every guided spec must import it
// from e2e/support/guarded-test.ts, so that the write guard covers its writes by construction.
// The import can span several lines (import {\n  test,\n  expect\n} from "@playwright/test"), so the check
// reads the whole import statement, not one line at a time. Sample cases below prove the check works.
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const E2E = join(import.meta.dir, "..", "..", "e2e");

// True when any import from "@playwright/test" (single or multi-line) brings in a binding named `test`.
export function importsTestFromPlaywright(src: string): boolean {
  // A namespace import (import * as pw from "@playwright/test") brings in pw.test, so it is treated as a direct import.
  if (/import\s*\*\s*as\s+\w+\s*from\s*["']@playwright\/test["']/.test(src)) return true;
  const importRe = /import\s*\{([^}]*)\}\s*from\s*["']@playwright\/test["']/g;
  for (const m of src.matchAll(importRe)) {
    const names = m[1].split(",").map((n) => n.trim().split(/\s+as\s+/)[0]).filter(Boolean);
    if (names.includes("test")) return true;
  }
  return false;
}

describe("guided specs use the guarded test fixture", () => {
  const specs = readdirSync(E2E).filter((f) => /^guided-.*\.spec\.ts$/.test(f));
  test("there are guided specs to check", () => {
    expect(specs.length).toBeGreaterThan(10);
  });
  for (const f of specs) {
    test(`${f} imports test from the guarded fixture, not from @playwright/test`, () => {
      const src = readFileSync(join(E2E, f), "utf8");
      const guarded = /from\s*["']\.\/support\/guarded-test["']/.test(src);
      expect(importsTestFromPlaywright(src), `${f} imports test from @playwright/test`).toBe(false);
      expect(guarded, `${f} does not import the guarded fixture`).toBe(true);
    });
  }
});

describe("the import check itself (revert-checks: it must catch the bad forms)", () => {
  test("a one-line import of test is caught", () => {
    expect(importsTestFromPlaywright(`import { test, expect } from "@playwright/test";`)).toBe(true);
  });
  test("a MULTI-LINE import of test is caught", () => {
    expect(importsTestFromPlaywright(`import {\n  test,\n  expect,\n} from "@playwright/test";`)).toBe(true);
  });
  test("an aliased test (test as t) is still a direct import and is caught", () => {
    expect(importsTestFromPlaywright(`import { test as t } from "@playwright/test";`)).toBe(true);
    expect(importsTestFromPlaywright(`import {\n  expect,\n  test as t\n} from "@playwright/test";`)).toBe(true);
  });
  test("expect alone from @playwright/test is allowed", () => {
    expect(importsTestFromPlaywright(`import { expect } from "@playwright/test";`)).toBe(false);
  });
  test("a namespace import of @playwright/test (pw.test) is caught (round 4)", () => {
    expect(importsTestFromPlaywright(`import * as pw from "@playwright/test";`)).toBe(true);
  });
  test("revert-check: removing the namespace rule would let pw.test through", () => {
    const withoutNs = `import * as pw from "@playwright/test";`.replace(/import\s*\*\s*as\s+\w+\s*from\s*["']@playwright\/test["']/, "");
    expect(importsTestFromPlaywright(withoutNs)).toBe(false);
  });
  test("the guarded fixture import is not a @playwright/test import", () => {
    expect(importsTestFromPlaywright(`import { test, expect } from "./support/guarded-test";`)).toBe(false);
  });
});
