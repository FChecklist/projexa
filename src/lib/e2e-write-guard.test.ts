// Unit test for the write guard the guided specs call before every write (e2e/support/write-guard.ts).
// Fails closed: every refusal must throw; the one allowed case must pass.
import { describe, expect, test } from "bun:test";
import { checkWriteTarget, orgIdOf } from "../../e2e/support/write-guard";

const URL_OK = "https://projexa-ai.com";
const ORG_OK = "org-meridian-test-0001";
const base = { baseUrl: URL_OK, expectedBaseUrl: URL_OK, targetOrgId: ORG_OK, expectedOrgId: ORG_OK };

describe("guided-spec write guard (fail closed)", () => {
  test("a right write passes: base URL matches, org matches the Meridian test org", () => {
    expect(() => checkWriteTarget(base)).not.toThrow();
  });
  test("a wrong base URL is refused", () => {
    expect(() => checkWriteTarget({ ...base, baseUrl: "https://elsewhere.example" })).toThrow(/is not AUDIT37_BASE_URL/);
  });
  test("a missing AUDIT37_BASE_URL is refused (no default target)", () => {
    expect(() => checkWriteTarget({ ...base, expectedBaseUrl: undefined })).toThrow(/AUDIT37_BASE_URL is not set/);
  });
  test("a wrong org is refused", () => {
    expect(() => checkWriteTarget({ ...base, targetOrgId: "org-some-real-customer" })).toThrow(/not the Meridian test org/);
  });
  test("a missing target org is refused", () => {
    expect(() => checkWriteTarget({ ...base, targetOrgId: undefined })).toThrow(/organisation of the target project is unknown/);
  });
  test("a missing expected Meridian org id is refused", () => {
    expect(() => checkWriteTarget({ ...base, expectedOrgId: undefined })).toThrow(/E2E_MERIDIAN_ORG_ID is not set/);
  });
  test("orgIdOf reads only a real org id string, never a guess", () => {
    expect(orgIdOf({ id: "p1", name: "x" })).toBeUndefined();
    expect(orgIdOf({ id: "p1", orgId: ORG_OK })).toBe(ORG_OK);
    expect(orgIdOf({ id: "p1", organizationId: "" })).toBeUndefined();
  });
});
