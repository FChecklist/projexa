// Checks the body of PATCH /api/schedule/tasks/[id] before it reaches VERIDIAN (PR #507 audit B round 2).
// Why: the route forwarded any body as is. Only the fields the schedule screens send are allowed, each checked
// for type, range and length. Anything else is a 400.

export const SCHEDULE_PRIORITIES = ["no_priority", "low", "medium", "high", "urgent"] as const;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED = ["title", "description", "priority", "statusId", "startDate", "dueDate", "completionPercentage", "milestoneId", "isArchived", "assigneeIds"] as const;

export type SchedulePatchResult = { ok: true; body: Record<string, unknown> } | { ok: false; error: string };

function realDate(s: string): boolean {
  if (!DATE_RE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export function checkSchedulePatchBody(raw: unknown): SchedulePatchResult {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return { ok: false, error: "Request body must be a JSON object" };
  const body = raw as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(body)) {
    if (!(ALLOWED as readonly string[]).includes(key)) return { ok: false, error: `Unsupported field: ${key}` };
  }
  for (const key of Object.keys(body)) {
    const v = body[key];
    switch (key) {
      case "title": {
        if (typeof v !== "string" || v.trim() === "") return { ok: false, error: "title is required" };
        if (v.trim().length > 200) return { ok: false, error: "title must be 200 characters or fewer" };
        out.title = v.trim(); break;
      }
      case "description": {
        // An empty description is sent as null (the task form clears it that way). Null clears it: it is allowed.
        if (v === null) { out.description = null; break; }
        if (typeof v !== "string") return { ok: false, error: "description must be text" };
        if (v.length > 5000) return { ok: false, error: "description must be 5000 characters or fewer" };
        out.description = v; break;
      }
      case "priority": {
        if (typeof v !== "string" || !(SCHEDULE_PRIORITIES as readonly string[]).includes(v)) return { ok: false, error: "priority is not a known priority" };
        out.priority = v; break;
      }
      case "statusId": case "milestoneId": {
        if (v === null && key === "milestoneId") { out[key] = null; break; }
        if (typeof v !== "string" || v.trim() === "" || v.length > 100) return { ok: false, error: `${key} must be an id` };
        out[key] = v; break;
      }
      case "startDate": case "dueDate": {
        if (v === null || v === "") { out[key] = null; break; }
        if (typeof v !== "string" || !realDate(v)) return { ok: false, error: `${key} must be YYYY-MM-DD` };
        out[key] = v; break;
      }
      case "completionPercentage": {
        if (typeof v !== "number" || !Number.isInteger(v) || v < 0 || v > 100) return { ok: false, error: "completionPercentage must be a whole number from 0 to 100" };
        out.completionPercentage = v; break;
      }
      case "assigneeIds": {
        // S-C2 (NEW-2): the ids of the people on the task. A list of up to 50 non-blank ids of up to 100 characters each.
        if (!Array.isArray(v) || v.length > 50 || v.some((x) => typeof x !== "string" || x.trim() === "" || x.length > 100)) return { ok: false, error: "assigneeIds must be a list of ids" };
        out.assigneeIds = v; break;
      }
      case "isArchived": {
        if (typeof v !== "boolean") return { ok: false, error: "isArchived must be true or false" };
        out.isArchived = v; break;
      }
    }
  }
  return { ok: true, body: out };
}
