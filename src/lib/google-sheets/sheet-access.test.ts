/// <reference types="bun-types" />
// Project PRJX, 28 Dec 2026. What the Google Sheet may and may not do. Source checks: the module reads Google and the database at run time.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const read = (f: string) => readFileSync(join(import.meta.dir, f), "utf8");

describe("Google Sheet access", () => {
  test("a role is never changed from the sheet", () => {
    const pull = read("pull.ts");
    expect(pull).not.toContain("updateMemberRole");
    expect(pull).toContain("SHEET_ROLE_CHANGE_REFUSED");
  });
  test("a client viewer is not given the sheet and no row is accepted in their name", () => {
    expect(read("pull.ts")).toContain('filter((m) => m.role !== "client_viewer")');
    expect(read("spreadsheet-builder.ts")).toContain('filter((x) => x.role !== "client_viewer")');
  });
});
