// Fails if any guided spec imports `test` straight from @playwright/test. Every guided spec must import it
// from e2e/support/guarded-test.ts, so that the write guard covers its writes by construction.
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const E2E = join(import.meta.dir, "..", "..", "e2e");

describe("guided specs use the guarded test fixture", () => {
  const specs = readdirSync(E2E).filter((f) => /^guided-.*\.spec\.ts$/.test(f));
  test("there are guided specs to check", () => {
    expect(specs.length).toBeGreaterThan(10);
  });
  for (const f of specs) {
    test(`${f} imports test from the guarded fixture, not from @playwright/test`, () => {
      const src = readFileSync(join(E2E, f), "utf8");
      const direct = src.split("\n").some((l) => /import\s*\{[^}]*\btest\b[^}]*\}\s*from\s*["']@playwright\/test["']/.test(l));
      const guarded = /from\s*["']\.\.\/support\/guarded-test["']/.test(src);
      expect(direct, `${f} imports test from @playwright/test`).toBe(false);
      expect(guarded, `${f} does not import the guarded fixture`).toBe(true);
    });
  }
});
