// Unit test for the write guard the guided specs call before every write (e2e/support/write-guard.ts).
// Fails closed: every refusal must throw; the right cases must pass.
import { describe, expect, test } from "bun:test";
import { ALLOWED_WRITE_BASE_URLS, checkWriteTarget, MERIDIAN_TEST_ORG, readUserOrg, requireAudit37BaseUrl } from "../../e2e/support/write-guard";

const URL_OK = "https://projexa-ai.com";
const ORG_OK = "org-meridian-test-0001";
const good = {
  baseUrl: URL_OK,
  expectedBaseUrl: URL_OK,
  expectedOrgId: ORG_OK,
  userOrgId: ORG_OK,
  userOrgName: MERIDIAN_TEST_ORG,
};

describe("guided-spec write guard (fail closed)", () => {
  test("a right write passes: base URL, user org id and name all match", () => {
    expect(() => checkWriteTarget(good)).not.toThrow();
  });
  test("a right write to a project the user can list passes", () => {
    expect(() => checkWriteTarget({ ...good, targetProjectId: "p1", listedProjectIds: ["p1", "p2"] })).not.toThrow();
  });
  test("a wrong base URL is refused", () => {
    expect(() => checkWriteTarget({ ...good, baseUrl: "https://elsewhere.example" })).toThrow(/is not AUDIT37_BASE_URL/);
  });
  test("a missing AUDIT37_BASE_URL is refused (no default target)", () => {
    expect(() => checkWriteTarget({ ...good, expectedBaseUrl: undefined })).toThrow(/AUDIT37_BASE_URL is not set/);
  });
  test("a wrong user org is refused", () => {
    expect(() => checkWriteTarget({ ...good, userOrgId: "org-some-real-customer" })).toThrow(/not the Meridian test org/);
  });
  test("a missing user org id is refused", () => {
    expect(() => checkWriteTarget({ ...good, userOrgId: undefined })).toThrow(/organisation id is unknown/);
  });
  test("a user org with the wrong name is refused even when the id matches", () => {
    expect(() => checkWriteTarget({ ...good, userOrgName: "Some Real Customer Ltd" })).toThrow(/not the Meridian test org/);
  });
  test("a missing user org name is refused", () => {
    expect(() => checkWriteTarget({ ...good, userOrgName: undefined })).toThrow(/organisation name is unknown/);
  });
  test("a missing Meridian org id is refused", () => {
    expect(() => checkWriteTarget({ ...good, expectedOrgId: undefined })).toThrow(/E2E_MERIDIAN_ORG_ID is not set/);
  });
  test("a target project the user cannot list is refused", () => {
    expect(() => checkWriteTarget({ ...good, targetProjectId: "p9", listedProjectIds: ["p1"] })).toThrow(/can list/);
  });
  test("readUserOrg reads id and name only from the organisation GET, and returns nothing when the GET fails", async () => {
    const ok = { get: async () => ({ ok: () => true, json: async () => ({ organization: { id: ORG_OK, name: MERIDIAN_TEST_ORG } }) }) };
    expect(await readUserOrg(ok)).toEqual({ id: ORG_OK, name: MERIDIAN_TEST_ORG });
    const fail = { get: async () => ({ ok: () => false, json: async () => ({}) }) };
    expect(await readUserOrg(fail)).toEqual({});
  });
});

describe("base URL allow-list and no default target", () => {
  test("unset AUDIT37_BASE_URL is refused, with a clear message", () => {
    // Isolated (PR 492 round 3): the variable is removed for this check only and restored afterwards, so an exported AUDIT37_BASE_URL in the runner cannot make it pass.
    const saved = process.env.AUDIT37_BASE_URL;
    delete process.env.AUDIT37_BASE_URL;
    try {
      expect(() => requireAudit37BaseUrl()).toThrow();
    } finally {
      if (saved === undefined) delete process.env.AUDIT37_BASE_URL;
      else process.env.AUDIT37_BASE_URL = saved;
    }
  });
  test("a host not on the allow-list is refused even when it equals AUDIT37_BASE_URL", () => {
    const evil = "https://evil.example";
    expect(() => checkWriteTarget({ ...good, baseUrl: evil, expectedBaseUrl: evil })).toThrow(/allow-list/);
  });
  test("right host with the wrong org is refused", () => {
    expect(() => checkWriteTarget({ ...good, userOrgId: "org-other", userOrgName: "Other" })).toThrow(/not the Meridian test org/);
  });
  test("right host with the right org passes", () => {
    expect(ALLOWED_WRITE_BASE_URLS).toContain("https://projexa-ai.com");
    expect(() => checkWriteTarget(good)).not.toThrow();
  });
});
