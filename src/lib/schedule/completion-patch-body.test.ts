// S-C2 (owner hold): the manual % override body is refused unless the % is a whole number 0-100 (when it is sent).
import { describe, expect, test } from "bun:test";
import { checkCompletionPatchBody, COMPLETION_PERCENT_MESSAGE } from "./completion-patch-body";

describe("PATCH /api/schedule/tasks/[id]/completion body check", () => {
  test("a whole number from 0 to 100 is accepted and passed on", () => {
    expect(checkCompletionPatchBody({ completionPercentage: 0, note: "ok" })).toEqual({ ok: true, body: { completionPercentage: 0, note: "ok" } });
    expect(checkCompletionPatchBody({ completionPercentage: 100 }).ok).toBe(true);
  });
  test("a decimal, a text value, a range error and a null are refused", () => {
    for (const pct of [45.5, "50", -1, 101, null, Number.NaN]) {
      expect(checkCompletionPatchBody({ completionPercentage: pct })).toEqual({ ok: false, error: COMPLETION_PERCENT_MESSAGE });
    }
  });
  test("a body without the percentage is passed on (the VERIDIAN note rule decides)", () => {
    expect(checkCompletionPatchBody({ note: "only a note" }).ok).toBe(true);
  });
  test("a non-object body is refused", () => {
    expect(checkCompletionPatchBody(null).ok).toBe(false);
    expect(checkCompletionPatchBody([1]).ok).toBe(false);
    expect(checkCompletionPatchBody("text").ok).toBe(false);
  });
});
