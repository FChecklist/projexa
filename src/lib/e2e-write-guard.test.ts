// Unit test for the write guard the guided specs use (e2e/support/write-guard.ts). Fails closed: every
// refusal case must throw, and the one allowed case must pass.
import { describe, expect, test } from "bun:test";
import { checkWriteTarget, MERIDIAN_TEST_ORG } from "../../e2e/support/write-guard";

const URL_OK = "https://projexa-ai.com";

describe("guided-spec write guard (fail closed)", () => {
  test("allows a write only when the base URL matches AUDIT37_BASE_URL and the org is Meridian", () => {
    expect(() => checkWriteTarget({ baseUrl: URL_OK, expectedBaseUrl: URL_OK, orgName: MERIDIAN_TEST_ORG })).not.toThrow();
  });
  test("refuses when AUDIT37_BASE_URL is not set (no default target)", () => {
    expect(() => checkWriteTarget({ baseUrl: URL_OK, expectedBaseUrl: undefined, orgName: MERIDIAN_TEST_ORG })).toThrow(/AUDIT37_BASE_URL is not set/);
  });
  test("refuses when the base URL is not the one named", () => {
    expect(() => checkWriteTarget({ baseUrl: "https://other.example", expectedBaseUrl: URL_OK, orgName: MERIDIAN_TEST_ORG })).toThrow(/not the one named/);
  });
  test("refuses when the organisation is not the Meridian test org", () => {
    expect(() => checkWriteTarget({ baseUrl: URL_OK, expectedBaseUrl: URL_OK, orgName: "Some Real Customer Ltd" })).toThrow(/not the Meridian test organisation/);
  });
  test("refuses when the organisation is unknown", () => {
    expect(() => checkWriteTarget({ baseUrl: URL_OK, expectedBaseUrl: URL_OK, orgName: undefined })).toThrow(/unknown/);
  });
});
