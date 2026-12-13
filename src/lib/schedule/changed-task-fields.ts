// S-C2 (11 Dec 2026): the task form sends only the fields the person changed, and the % as a whole number.
// Kept out of the component so a plain unit test can check it. Used by ScheduleTaskObjectClient on both save paths.
import type { TaskPatch } from "@/lib/local-first/local-writes";

/** The task fields a waiting local edit (the outbox op's params) can carry. */
export const EDITABLE_FIELDS = ["title", "description", "priority", "statusId", "startDate", "dueDate", "completionPercentage"] as const;
/** An empty date input and a missing date are the same thing. */
export const norm = (key: (typeof EDITABLE_FIELDS)[number], v: unknown) => ((key === "startDate" || key === "dueDate" || key === "description") && (v === "" || v === undefined) ? null : v);

/** The % the server takes: a whole number from 0 to 100. The form input allows a decimal (45.5), so round before sending. */
export function roundPercent(value: unknown): unknown {
  if (typeof value !== "number" || !Number.isFinite(value)) return value;
  return Math.round(value); // the range 0-100 is checked on the form before this (ScheduleTaskObjectClient handleSave)
}

/**
 * LOCAL-FIRST (FB data:F3): ONLY the fields the person changed since the form opened. A field they did not touch is never
 * sent -- in particular a BOQ-linked task's % complete, which the server derives and refuses as typed.
 */
export function changedTaskFields(opened: Partial<Record<string, unknown>>, values: Partial<Record<string, unknown>>): TaskPatch {
  const patch: Record<string, unknown> = {};
  for (const key of EDITABLE_FIELDS) {
    if (!(key in values)) continue;
    const now = norm(key, values[key]);
    if (now !== norm(key, opened[key])) patch[key] = now;
  }
  // S-C2: the server takes the % as a whole number. Compare the raw values (above), so an untouched 45.5 is not "changed"
  // and a real change to 46 is still sent; only the value sent is rounded.
  if ("completionPercentage" in patch) patch.completionPercentage = roundPercent(patch.completionPercentage);
  return patch as TaskPatch;
}

