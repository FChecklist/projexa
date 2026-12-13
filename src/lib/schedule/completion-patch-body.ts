// S-C2 (owner hold, 11 Dec 2026): the body of PATCH /api/schedule/tasks/[id]/completion (the manual % override) is checked
// before it reaches VERIDIAN. The % must be a whole number from 0 to 100 when it is sent. A note is still required by
// VERIDIAN itself, and that rule is not changed here. The role gate (PM or above) stays in the middleware.

export type CompletionPatchResult = { ok: true; body: Record<string, unknown> } | { ok: false; error: string };

export const COMPLETION_PERCENT_MESSAGE = "The % complete must be a whole number from 0 to 100.";

export function checkCompletionPatchBody(raw: unknown): CompletionPatchResult {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return { ok: false, error: "Request body must be a JSON object" };
  const body = raw as Record<string, unknown>;
  if ("completionPercentage" in body) {
    const pct = body.completionPercentage;
    if (typeof pct !== "number" || !Number.isInteger(pct) || pct < 0 || pct > 100) return { ok: false, error: COMPLETION_PERCENT_MESSAGE };
  }
  return { ok: true, body };
}
