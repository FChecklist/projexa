// Project Code: PRJX | Version: 0.4.1 | Change ID: CHG-PRJX-20261223-WO45 | Date: 2026-12-23
// Purpose (AUD-PRJ-04): a reply to the digest e-mail changes real records, so it
// must obey the same role rules as the same change made on screen. The web
// request gets those rules from middleware; the reply path never passes through
// middleware with a signed-in person, so it asks the same policy table here.
import { checkApiWriteAccess } from "@/lib/authz/api-write-policy";

// The /api route that performs the same change on screen, per digest item type.
const API_PATH_BY_ENTITY: Record<string, string> = {
  todo: "/api/todos",
  rfi: "/api/rfis",
  submittal: "/api/submittals",
  punch_list: "/api/punch-list",
  billing_milestone: "/api/billing-claims",
};

/**
 * The verbs this role may use on this kind of item: all of them or none.
 * An unknown item type or a missing role gives none (refuse when unsure).
 */
export function permittedDigestVerbs(entityType: string, verbs: string[], role: string | null | undefined): string[] {
  const base = API_PATH_BY_ENTITY[entityType];
  if (!base || !role) return [];
  return checkApiWriteAccess("PATCH", `${base}/item`, role).allowed ? verbs : [];
}
