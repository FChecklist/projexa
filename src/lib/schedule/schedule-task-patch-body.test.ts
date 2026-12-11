import { describe, expect, test } from "bun:test";
import { checkSchedulePatchBody } from "./schedule-task-patch-body";

describe("PATCH /api/schedule/tasks/[id] body check", () => {
  test("accepts each field the screens send", () => {
    expect(checkSchedulePatchBody({ completionPercentage: 40 }).ok).toBe(true);
    expect(checkSchedulePatchBody({ milestoneId: null }).ok).toBe(true);
    expect(checkSchedulePatchBody({ isArchived: true }).ok).toBe(true);
    expect(checkSchedulePatchBody({ title: "  Pour slab ", startDate: "2026-10-01", dueDate: null, priority: "high", statusId: "s1" })).toEqual({
      ok: true, body: { title: "Pour slab", startDate: "2026-10-01", dueDate: null, priority: "high", statusId: "s1" },
    });
  });
  test("accepts a null description (the form sends null to clear it)", () => {
    expect(checkSchedulePatchBody({ description: null })).toEqual({ ok: true, body: { description: null } });
    expect(checkSchedulePatchBody({ description: 42 }).ok).toBe(false);
  });
  test("refuses an unknown field", () => {
    expect(checkSchedulePatchBody({ title: "x", organizationId: "o2" }).ok).toBe(false);
  });
  test("refuses a non-object body", () => {
    expect(checkSchedulePatchBody(null).ok).toBe(false);
    expect(checkSchedulePatchBody([1]).ok).toBe(false);
  });
  test("refuses a percentage outside 0 to 100 or not a whole number", () => {
    expect(checkSchedulePatchBody({ completionPercentage: 101 }).ok).toBe(false);
    expect(checkSchedulePatchBody({ completionPercentage: 12.5 }).ok).toBe(false);
    expect(checkSchedulePatchBody({ completionPercentage: "50" }).ok).toBe(false);
  });
  test("refuses a date that is not real, and an unknown priority", () => {
    expect(checkSchedulePatchBody({ dueDate: "2026-02-30" }).ok).toBe(false);
    expect(checkSchedulePatchBody({ priority: "panic" }).ok).toBe(false);
  });
  test("refuses an isArchived that is not a boolean", () => {
    expect(checkSchedulePatchBody({ isArchived: "yes" }).ok).toBe(false);
  });
  test("S-C2 NEW-2: assigneeIds is accepted as a list of ids, refused when not a list of ids", () => {
    expect(checkSchedulePatchBody({ assigneeIds: ["u1", "u2"] })).toEqual({ ok: true, body: { assigneeIds: ["u1", "u2"] } });
    expect(checkSchedulePatchBody({ assigneeIds: [] }).ok).toBe(true);
    expect(checkSchedulePatchBody({ assigneeIds: "u1" }).ok).toBe(false);
    expect(checkSchedulePatchBody({ assigneeIds: [""] }).ok).toBe(false);
    expect(checkSchedulePatchBody({ assigneeIds: [42] }).ok).toBe(false);
  });
});
