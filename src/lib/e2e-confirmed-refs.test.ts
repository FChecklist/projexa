// PR 492 round 6 (audit A final-2 M1). requireConfirmedRefs refuses any Supabase project ref the owner has not listed in
// AUDIT37_CONFIRMED_REFS. Each test passes an explicit env object, so the runner's environment cannot change the result.
import { describe, expect, test } from "bun:test";
import { PROJECT_REFS, requireConfirmedRefs } from "../../e2e/support/write-guard";

describe("owner-confirmed project refs (round 6)", () => {
  test("nothing listed: refused, with the K17 pointer", () => {
    expect(() => requireConfirmedRefs([PROJECT_REFS.PROJEXA_AUTH], {})).toThrow(/not owner-confirmed, see K17/);
  });
  test("a blank list is refused", () => {
    expect(() => requireConfirmedRefs([PROJECT_REFS.PROJEXA_AUTH], { AUDIT37_CONFIRMED_REFS: "  ,  " })).toThrow(/not owner-confirmed/);
  });
  test("a partial list is refused, and the missing ref is named", () => {
    expect(() => requireConfirmedRefs([PROJECT_REFS.PCRJML_SYNC_AND_VERIDIAN, PROJECT_REFS.PROJEXA_AUTH], { AUDIT37_CONFIRMED_REFS: PROJECT_REFS.PROJEXA_AUTH })).toThrow(
      new RegExp(PROJECT_REFS.PCRJML_SYNC_AND_VERIDIAN),
    );
  });
  test("every ref listed by the owner is accepted", () => {
    const env = { AUDIT37_CONFIRMED_REFS: `${PROJECT_REFS.PCRJML_SYNC_AND_VERIDIAN}, ${PROJECT_REFS.PROJEXA_AUTH}` };
    expect(requireConfirmedRefs([PROJECT_REFS.PCRJML_SYNC_AND_VERIDIAN, PROJECT_REFS.PROJEXA_AUTH], env)).toEqual([
      PROJECT_REFS.PCRJML_SYNC_AND_VERIDIAN,
      PROJECT_REFS.PROJEXA_AUTH,
    ]);
  });
  test("the refs in code are the two the audit names", () => {
    expect(PROJECT_REFS.PCRJML_SYNC_AND_VERIDIAN).toBe("pcrjmlpuqsbocqfwoxod");
    expect(PROJECT_REFS.PROJEXA_AUTH).toBe("evpckeuxgvahguwsaeul");
  });
});
