/// <reference types="bun-types" />
import { describe, test, expect } from "bun:test";
import { permittedDigestVerbs } from "./digest-verb-access";

const TYPES = ["todo", "rfi", "submittal", "punch_list", "billing_milestone"];

describe("permittedDigestVerbs (AUD-PRJ-04)", () => {
  test("client_viewer, a missing role and an unknown role get no verb on any item type", () => {
    for (const type of TYPES) {
      for (const role of ["client_viewer", null, undefined, "stranger"]) {
        expect(permittedDigestVerbs(type, ["x"], role)).toEqual([]);
      }
    }
  });

  test("each role gets exactly what the same change on screen allows", () => {
    const allowed = (role: string) => TYPES.filter((t) => permittedDigestVerbs(t, ["x"], role).length === 1);
    expect(allowed("owner")).toEqual(TYPES);
    expect(allowed("pm")).toEqual(TYPES);
    expect(allowed("site_engineer")).toEqual(["todo", "rfi", "submittal", "punch_list"]);
    expect(allowed("member")).toEqual(["todo"]);
  });

  test("an unknown item type gets no verb", () => {
    expect(permittedDigestVerbs("payroll", ["x"], "owner")).toEqual([]);
  });
});
