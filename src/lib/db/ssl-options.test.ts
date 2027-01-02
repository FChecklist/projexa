/// <reference types="bun-types" />
// Project PRJX | v0.4.1 | Change CHG-PRJX-20261231-001 | 31 Dec 2026
// The database certificate is checked when one is configured.
import { describe, expect, test } from "bun:test";
import { dbSslOptions } from "./index";

describe("dbSslOptions", () => {
  test("no certificate configured: unchanged behaviour", () => {
    expect(dbSslOptions("")).toEqual({ rejectUnauthorized: false });
  });

  test("certificate configured: checked, and escaped newlines are restored", () => {
    expect(dbSslOptions("-----BEGIN CERTIFICATE-----\\nabc\\n-----END CERTIFICATE-----")).toEqual({
      ca: "-----BEGIN CERTIFICATE-----\nabc\n-----END CERTIFICATE-----",
      rejectUnauthorized: true,
    });
  });
});
