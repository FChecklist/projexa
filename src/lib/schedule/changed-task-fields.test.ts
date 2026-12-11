// S-C2 (11 Dec 2026): the task form sends only the fields the person changed, with the % rounded to a whole number.
// A legacy task (a long title, an odd priority, an empty status) must not be re-sent when only its due date moved,
// because the edge and the Next route refuse those values. Tests for changedTaskFields and roundPercent.
import { describe, expect, test } from "bun:test";
import { changedTaskFields, roundPercent } from "./changed-task-fields";

// A legacy task as it is stored: a title over the 200-character limit, a priority outside the five values, no status.
const legacy = {
  title: "L".repeat(230),
  description: null as string | null,
  priority: "critical_legacy",
  statusId: "" as string | null,
  startDate: "2026-01-05",
  dueDate: "2026-01-20",
  completionPercentage: 40,
};

describe("changedTaskFields: a legacy task where only the due date changes sends only the due date", () => {
  test("the long title, the odd priority and the empty status are not in the patch", () => {
    const values = { ...legacy, dueDate: "2026-02-01" };
    expect(changedTaskFields(legacy, values)).toEqual({ dueDate: "2026-02-01" });
  });
  test("an unchanged form sends nothing", () => {
    expect(changedTaskFields(legacy, { ...legacy })).toEqual({});
  });
  test("an empty date input and a missing date are the same, so no change is sent", () => {
    const opened = { ...legacy, dueDate: null };
    expect(changedTaskFields(opened, { ...legacy, dueDate: "" })).toEqual({});
  });
  test("a field the person changed is sent with its value", () => {
    expect(changedTaskFields(legacy, { ...legacy, priority: "high" })).toEqual({ priority: "high" });
  });
});

describe("changedTaskFields: an untouched decimal % is not sent (a BOQ-derived % is refused by the server)", () => {
  test("opened at 45.5 and not touched: nothing is sent", () => {
    expect(changedTaskFields({ ...legacy, completionPercentage: 45.5 }, { ...legacy, completionPercentage: 45.5 })).toEqual({});
  });
  test("opened at 45.5 and the person types 46: the change is sent, as 46 (not dropped as unchanged)", () => {
    expect(changedTaskFields({ ...legacy, completionPercentage: 45.5 }, { ...legacy, completionPercentage: 46 })).toEqual({ completionPercentage: 46 });
  });
  test("a real change to the % is sent, rounded", () => {
    expect(changedTaskFields({ ...legacy, completionPercentage: 40 }, { ...legacy, completionPercentage: 60.4 })).toEqual({ completionPercentage: 60 });
  });
});

describe("roundPercent: the % sent to the server is a whole number from 0 to 100", () => {
  test("a decimal rounds to the nearest whole number", () => {
    expect(roundPercent(45.5)).toBe(46);
    expect(roundPercent(45.4)).toBe(45);
  });
  test("a whole number is unchanged", () => {
    expect(roundPercent(40)).toBe(40);
  });
  test("an out-of-range value is not clamped here: the form refuses it before saving", () => {
    expect(roundPercent(-3)).toBe(-3);
    expect(roundPercent(120)).toBe(120);
  });
  test("a value that is not a finite number is returned as it is", () => {
    expect(roundPercent(Number.NaN)).toBeNaN();
    expect(roundPercent("50")).toBe("50");
  });
  test("a decimal typed on the form is rounded before the patch is built", () => {
    const values = { ...legacy, completionPercentage: roundPercent(45.5) as number };
    expect(changedTaskFields(legacy, values)).toEqual({ completionPercentage: 46 });
  });
});
