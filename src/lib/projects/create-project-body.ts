/**
 * Project: PROJEXA (projexa repo)
 * Version: 1.0.1 (projexa PR #509)
 * Change ID: CHG-PRJX-20261210-PROJCREATE
 * Date: 2026-12-10
 * Purpose: checks the body of POST /api/projects before it is sent to the compliance backend, so a missing,
 *          blank or non-text project name is refused with 400 and never reaches the upstream call.
 */
// Checks the body of POST /api/projects before it is sent to the compliance backend.
// Why: a name that is not text (for example the number 12345) used to be forwarded as is,
// and the backend answered with a 500 "Failed to create project". A bad request is a 400.
// Owner requirement 'blank project name is refused' (Sumeet's 111 list, row 3-4 family) also applies here.

export type CreateProjectBodyResult =
  | { ok: true; body: Record<string, unknown> }
  | { ok: false; error: string };

export const NAME_REQUIRED = "name is required";
export const CREATE_PROJECT_FIELDS = ["name", "description", "startDate", "targetDate"] as const;

export function checkCreateProjectBody(raw: unknown): CreateProjectBodyResult {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { ok: false, error: NAME_REQUIRED };
  }
  const body = raw as Record<string, unknown>;
  // S-C2 (NEW-3): only the fields the create form sends. An unknown key is a 400, not forwarded to the backend.
  for (const key of Object.keys(body)) {
    if (!(CREATE_PROJECT_FIELDS as readonly string[]).includes(key)) return { ok: false, error: `Unsupported field: ${key}` };
  }
  if (typeof body.name !== "string" || body.name.trim() === "") return { ok: false, error: NAME_REQUIRED };
  // The value is sent as it was typed: the same body goes to the upstream on the Next route and on the edge function, so both agree.
  return { ok: true, body };
}
