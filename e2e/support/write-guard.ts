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

// PR 492 round 4 (audit A M1). The OUTBOX writes do not go to the site. They go to the sync function (projexa-sync), which is
// a different Supabase host (SYNC_BASE in e2e/support/real-backend.ts, the same URL the app ships as SYNC_BASE_URL in
// src/lib/local-first/sync-client.ts). The owner has NOT confirmed which Supabase project that is (KNOWN_ISSUES K17; the
// registry lists the ref as the compliance-tracker database). So no sync ref is allowed by default: the list below is EMPTY.
// The only way to allow one is for the owner to name the confirmed ref in AUDIT37_SYNC_CONFIRMED_REF in their own shell.
// The owner's decision is NOT made here.
export const CONFIRMED_SYNC_REFS_IN_CODE: readonly string[] = [];
export const SYNC_CONFIRMED_ENV = "AUDIT37_SYNC_CONFIRMED_REF";

// The Supabase project ref of a projexa-sync URL, e.g. pcrjmlpuqsbocqfwoxod from https://pcrjmlpuqsbocqfwoxod.supabase.co/functions/v1/...
export function syncRefOf(syncBase: string): string | null {
  const m = /^https:\/\/([a-z0-9]+)\.supabase\.co\//.exec(syncBase);
  return m ? m[1] : null;
}

// Refuses a sync target unless the owner has named its ref in the env var (the confirmation). CONFIRMED_SYNC_REFS_IN_CODE stays
// empty: a ref is added there only in a reviewed change. Fails closed.
export function requireSyncTargetConfirmed(syncBase: string, env: Record<string, string | undefined> = process.env): string {
  const ref = syncRefOf(syncBase);
  if (!ref) throw new Error(`sync target ${syncBase} is not a projexa-sync function URL on a Supabase host; refusing to write.`);
  const confirmed = env[SYNC_CONFIRMED_ENV]?.trim();
  if (!confirmed) {
    throw new Error(`sync target not owner-confirmed, see K17 (docs/KNOWN_ISSUES.md). The laptop specs write to ${ref} through the outbox. Set ${SYNC_CONFIRMED_ENV} to that ref only after the owner confirms it.`);
  }
  if (confirmed !== ref) throw new Error(`sync target ${ref} is not the owner-confirmed ref named in ${SYNC_CONFIRMED_ENV}; refusing to write. See K17.`);
  return ref;
}

// PR 492 round 6 (audit A final-2 M1). The real-network specs (audit37-real-*, ai-link-mint, r41 and r82 env1) write to, or read from,
// Supabase projects directly. Each names the project refs it touches, and each ref must be listed by the owner in AUDIT37_CONFIRMED_REFS
// (comma separated). Unset = refused. This is the spec-level refusal; the sync host also has its own check above (K17).
export const CONFIRMED_REFS_ENV = "AUDIT37_CONFIRMED_REFS";
export const PROJECT_REFS = {
  PCRJML_SYNC_AND_VERIDIAN: "pcrjmlpuqsbocqfwoxod", // the sync host (K17); the registry lists it as the compliance-tracker (CMPL) database
  PROJEXA_AUTH: "evpckeuxgvahguwsaeul", // the PROJEXA auth and tenant project (PROJECTS.json:23)
} as const;

export function requireConfirmedRefs(refs: readonly string[], env: Record<string, string | undefined> = process.env): readonly string[] {
  const listed = (env[CONFIRMED_REFS_ENV] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const missing = refs.filter((r) => !listed.includes(r));
  if (missing.length > 0) {
    throw new Error(`project ref(s) ${missing.join(", ")} not owner-confirmed, see K17 (docs/KNOWN_ISSUES.md). Set ${CONFIRMED_REFS_ENV} to the confirmed refs only after the owner confirms them. Refusing to run.`);
  }
  return refs;
}
