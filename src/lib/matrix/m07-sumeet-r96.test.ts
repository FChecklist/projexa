/// <reference types="bun-types" />
// Sumeet R-96: "Scope of work in a project must be a real, usable concept in
// PROJEXA." Product design: one record, one screen -- the BOQ IS the Scope of
// Work. This pins the user-visible half: every state of /scope names itself
// "Scope of Work (BOQ)", and /scope is reachable from the nav. A static check
// of the page source (no browser), so it is the unit-level guard; the
// real-browser reach is covered by e2e/*scope*.
import { describe, test, expect } from "bun:test"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { MODULE_CATALOGUE } from "@/lib/module-catalogue"

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8")

describe("R-96 Scope of Work is a named, reachable screen", () => {
  const page = read("src/app/(app)/scope/page.tsx")

  test("every heading on /scope calls itself Scope of Work (BOQ)", () => {
    const headings = page.match(/<PageHeading title="[^"]*"/g) ?? []
    expect(headings.length).toBeGreaterThanOrEqual(4)
    for (const h of headings) expect(h).toContain("Scope of Work (BOQ)")
  })

  test("the list offers a Scope of Work tab", () => {
    expect(page).toContain('"Scope of Work"')
  })

  test("/scope is registered as an app route", () => {
    expect(MODULE_CATALOGUE.some((m) => m.id === "scope")).toBe(true)
  })
})

// R-96 (PRJX, change CHG-PRJX-20261217-R96, 2026-12-17, test-only): the
// re-audit found the DB row cites no implementation file, so the row could not
// be checked against code. This block pins the real scope-of-work files by
// name, so a rename or deletion fails CI instead of silently breaking the row.
// Plain-English: the Scope of Work (BOQ) list is read from the real BOQ data
// source, and the screens and API routes that create, submit and approve a
// BOQ must exist.
describe("R-96 Scope of Work implementation is present and wired", () => {
  const SCOPE_IMPLEMENTATION_FILES = [
    "src/components/ScopeClient.tsx",
    "src/components/ScopeObjectClient.tsx",
    "src/components/ScopeCreateClient.tsx",
    "src/components/ScopeReviseClient.tsx",
    "src/app/api/scope/route.ts",
    "src/app/api/scope/[id]/submit/route.ts",
    "src/app/api/scope/[id]/approve/route.ts",
  ]

  test.each(SCOPE_IMPLEMENTATION_FILES)("%s exists", (file) => {
    expect(existsSync(join(process.cwd(), file))).toBe(true)
  })

  test("the /scope list reads BOQs through fetchScopeList, not a placeholder", () => {
    expect(read("src/app/(app)/scope/page.tsx")).toContain("fetchScopeList")
  })
})
