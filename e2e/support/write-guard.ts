// Write guard for the guided specs. They write to a live backend. Before ANY write (POST, PUT, PATCH, DELETE)
// the spec must prove all of the following. If one is unknown or wrong, the guard throws and nothing is written.
// Fail closed. The checks are on the SIGNED-IN TEST USER's organisation (writes land in the user's org, tenant scope).
//   1. AUDIT37_BASE_URL is set, the base URL the spec writes to equals it, and that URL is on ALLOWED_WRITE_BASE_URLS.
//   2. E2E_MERIDIAN_ORG_ID is set (the Meridian E2E test org id, named by the owner).
//   3. The signed-in user's org id (GET /api/organization, read only) equals E2E_MERIDIAN_ORG_ID.
//   4. The signed-in user's org name equals the Meridian E2E test org name (MERIDIAN_TEST_ORG).
//   5. If a target project id is given, the same user can list it (it is in GET /api/projects).

export const MERIDIAN_TEST_ORG = "Meridian Construction Group (E2E Test Org)";

// The only base URLs the guided specs may write to. Any other base URL is refused, whatever AUDIT37_BASE_URL says.
// Add a staging host here only when it is known and owned by the team.
export const ALLOWED_WRITE_BASE_URLS = ["https://projexa-ai.com", "https://projects.projexa-ai.com"] as const;

// Fails with a clear message when AUDIT37_BASE_URL is not set. There is no default target.
export function requireAudit37BaseUrl(): string {
  const u = process.env.AUDIT37_BASE_URL;
  if (!u) throw new Error("AUDIT37_BASE_URL is not set. Name the base URL explicitly; the guided specs have no default target.");
  return u;
}

export type GuardInput = {
  baseUrl: string | undefined;          // the base URL the write goes to
  expectedBaseUrl: string | undefined;  // AUDIT37_BASE_URL
  expectedOrgId: string | undefined;    // E2E_MERIDIAN_ORG_ID
  userOrgId: string | undefined;        // org id of the signed-in user (undefined = unknown)
  userOrgName: string | undefined;      // org name of the signed-in user (undefined = unknown)
  targetProjectId?: string;             // the project the write targets, if any
  listedProjectIds?: string[];          // the projects the same user can list
};

export function checkWriteTarget(t: GuardInput): void {
  if (!t.expectedBaseUrl) throw new Error("write guard: AUDIT37_BASE_URL is not set. Refusing to write.");
  const norm = (u: string) => u.replace(/\/$/, "");
  if (!t.baseUrl || norm(t.baseUrl) !== norm(t.expectedBaseUrl)) {
    throw new Error(`write guard: base URL ${t.baseUrl ?? "(none)"} is not AUDIT37_BASE_URL. Refusing to write.`);
  }
  if (!(ALLOWED_WRITE_BASE_URLS as readonly string[]).includes(norm(t.baseUrl))) {
    throw new Error(`write guard: base URL ${t.baseUrl} is not on the allow-list of writable hosts. Refusing to write.`);
  }
  if (!t.expectedOrgId) throw new Error("write guard: E2E_MERIDIAN_ORG_ID is not set. Refusing to write.");
  if (!t.userOrgId) throw new Error("write guard: the signed-in user's organisation id is unknown. Refusing to write.");
  if (t.userOrgId !== t.expectedOrgId) throw new Error(`write guard: the signed-in user is in org ${t.userOrgId}, not the Meridian test org. Refusing to write.`);
  if (!t.userOrgName) throw new Error("write guard: the signed-in user's organisation name is unknown. Refusing to write.");
  if (t.userOrgName !== MERIDIAN_TEST_ORG) throw new Error(`write guard: the organisation is "${t.userOrgName}", not the Meridian test org. Refusing to write.`);
  if (t.targetProjectId !== undefined) {
    if (!t.listedProjectIds || !t.listedProjectIds.includes(t.targetProjectId)) {
      throw new Error(`write guard: project ${t.targetProjectId} is not one the signed-in user can list. Refusing to write.`);
    }
  }
}

// Reads the signed-in user's organisation with a read-only GET. Returns undefined fields when the answer does not say.
export async function readUserOrg(request: { get: (url: string) => Promise<{ ok(): boolean; json(): Promise<unknown> }> }): Promise<{ id?: string; name?: string }> {
  const res = await request.get("/api/organization");
  if (!res.ok()) return {};
  const body = (await res.json()) as { organization?: { id?: unknown; name?: unknown } } | null;
  const id = body?.organization?.id;
  const name = body?.organization?.name;
  return {
    id: typeof id === "string" && id.length > 0 ? id : undefined,
    name: typeof name === "string" && name.length > 0 ? name : undefined,
  };
}

// The single entry point the specs call before every write. It reads the user's org (read only), then checks.
export async function guardWrite(
  request: { get: (url: string) => Promise<{ ok(): boolean; json(): Promise<unknown> }> },
  baseUrl: string | undefined,
  target?: { projectId?: string; listedProjectIds?: string[] },
): Promise<void> {
  const org = await readUserOrg(request);
  checkWriteTarget({
    baseUrl,
    expectedBaseUrl: process.env.AUDIT37_BASE_URL,
    expectedOrgId: process.env.E2E_MERIDIAN_ORG_ID,
    userOrgId: org.id,
    userOrgName: org.name,
    targetProjectId: target?.projectId,
    listedProjectIds: target?.listedProjectIds,
  });
}
