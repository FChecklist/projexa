// Write guard for the guided specs. They write to a live backend, so before ANY write (POST, PUT, PATCH, DELETE)
// they must prove all of the following. If one is not proven the guard throws and nothing is written. Fail closed.
// 1. AUDIT37_BASE_URL is set, and the base URL the spec is about to write to equals it.
// 2. E2E_MERIDIAN_ORG_ID is set (the org id of the Meridian E2E test org, named by the owner).
// 3. The organisation id of the project being written to is known (read from the API) and equals (2).
// There is no way to verify (3) with the current API responses: /api/projects does not return an org id.
// So until the API returns it, every write is refused. That is the intended fail-closed result.

export type WriteTarget = {
  baseUrl: string | undefined;        // the base URL the write goes to
  expectedBaseUrl: string | undefined; // AUDIT37_BASE_URL
  targetOrgId: string | undefined;    // org id of the project written to (undefined = unknown)
  expectedOrgId: string | undefined;  // E2E_MERIDIAN_ORG_ID (undefined = not set)
};

export function checkWriteTarget(t: WriteTarget): void {
  if (!t.expectedBaseUrl) throw new Error("write guard: AUDIT37_BASE_URL is not set. Refusing to write.");
  if (!t.baseUrl || t.baseUrl.replace(/\/$/, "") !== t.expectedBaseUrl.replace(/\/$/, "")) {
    throw new Error(`write guard: base URL ${t.baseUrl ?? "(none)"} is not AUDIT37_BASE_URL. Refusing to write.`);
  }
  if (!t.expectedOrgId) throw new Error("write guard: E2E_MERIDIAN_ORG_ID is not set (the Meridian test org id). Refusing to write.");
  if (!t.targetOrgId) throw new Error("write guard: the organisation of the target project is unknown (the API does not return it). Refusing to write.");
  if (t.targetOrgId !== t.expectedOrgId) throw new Error(`write guard: the target project is in org ${t.targetOrgId}, not the Meridian test org. Refusing to write.`);
}

// Reads the org id the API gives for a project (if any). Returns undefined when the API does not say.
export function orgIdOf(project: unknown): string | undefined {
  const p = project as { orgId?: unknown; organizationId?: unknown } | null;
  const v = p?.orgId ?? p?.organizationId;
  return typeof v === "string" && v.length > 0 ? v : undefined;
}

// Single entry point the specs call before every write.
export function guardWrite(baseUrl: string | undefined, project: unknown): void {
  checkWriteTarget({
    baseUrl,
    expectedBaseUrl: process.env.AUDIT37_BASE_URL,
    targetOrgId: orgIdOf(project),
    expectedOrgId: process.env.E2E_MERIDIAN_ORG_ID,
  });
}
