// Write guard for the guided specs. They write to a live backend, so before any write they must prove two things:
// 1. the base URL is the one the operator named in AUDIT37_BASE_URL (no default, no silent production target);
// 2. the signed-in organisation is the Meridian test organisation (the E2E test org in e2e/users.ts).
// If either is not true the guard throws and nothing is written. Fail closed.

export const MERIDIAN_TEST_ORG = "Meridian Construction Group (E2E Test Org)";

export function checkWriteTarget(input: { baseUrl: string | undefined; expectedBaseUrl: string | undefined; orgName: string | undefined }): void {
  if (!input.expectedBaseUrl) {
    throw new Error("write guard: AUDIT37_BASE_URL is not set. Refusing to write.");
  }
  if (!input.baseUrl || input.baseUrl.replace(/\/$/, "") !== input.expectedBaseUrl.replace(/\/$/, "")) {
    throw new Error(`write guard: base URL ${input.baseUrl ?? "(none)"} is not the one named in AUDIT37_BASE_URL. Refusing to write.`);
  }
  if (input.orgName !== MERIDIAN_TEST_ORG) {
    throw new Error(`write guard: the organisation is ${input.orgName ?? "(unknown)"}, not the Meridian test organisation. Refusing to write.`);
  }
}
