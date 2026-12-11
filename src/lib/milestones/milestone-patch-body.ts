// Checks the body of PATCH /api/milestones/[id] before it reaches VERIDIAN (PR #507 audit B, major 2).
// Why: the route forwarded any body as is. Only the three fields the screens send are allowed, each checked
// for type and length. Anything else is a 400, so a typo or a hostile field never reaches the upstream.

export const MILESTONE_STATUSES = ["planned", "in_progress", "completed", "cancelled"] as const;
export const MILESTONE_NAME_MAX = 120;

export type MilestonePatchResult =
  | { ok: true; body: Record<string, string> }
  | { ok: false; error: string };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function checkMilestonePatchBody(raw: unknown): MilestonePatchResult {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return { ok: false, error: "Request body must be a JSON object" };
  const body = raw as Record<string, unknown>;
  const out: Record<string, string> = {};
  for (const key of Object.keys(body)) {
    if (key !== "name" && key !== "description" && key !== "targetDate" && key !== "status") return { ok: false, error: `Unsupported field: ${key}` };
  }
  if (body.name !== undefined) {
    if (typeof body.name !== "string") return { ok: false, error: "name must be text" };
    const name = body.name.trim();
    if (name === "") return { ok: false, error: "name is required" };
    if (name.length > MILESTONE_NAME_MAX) return { ok: false, error: `name must be ${MILESTONE_NAME_MAX} characters or fewer` };
    out.name = name;
  }
  // S-C2 (NEW-1): the milestone's description, text of up to 2000 characters.
  if (body.description !== undefined) {
    if (typeof body.description !== "string" || body.description.length > 2000) return { ok: false, error: "description must be text of 2000 characters or fewer" };
    out.description = body.description;
  }
  if (body.targetDate !== undefined) {
    if (typeof body.targetDate !== "string" || !DATE_RE.test(body.targetDate)) return { ok: false, error: "targetDate must be YYYY-MM-DD" };
    const d = new Date(`${body.targetDate}T00:00:00Z`);
    if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== body.targetDate) return { ok: false, error: "targetDate is not a real date" };
    out.targetDate = body.targetDate;
  }
  if (body.status !== undefined) {
    if (typeof body.status !== "string" || !(MILESTONE_STATUSES as readonly string[]).includes(body.status)) return { ok: false, error: "status is not a known milestone status" };
    out.status = body.status;
  }
  return { ok: true, body: out };
}
