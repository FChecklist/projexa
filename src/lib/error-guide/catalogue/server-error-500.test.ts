// PR 492 (CHG-PRJX-20261213-492): the exceptions-dashboard and invoices guided specs now expect
// net-data-service-slow instead of server-error. This test keeps the server-error path covered:
// a plain 500 on a route that no specific guide names must still get the generic server-error guide.
import { describe, expect, test } from "bun:test";
import { matchGuide } from "../match";

describe("server-error path stays covered (PR 492)", () => {
  test("a 500 on an unnamed route gets the generic server-error guide", () => {
    const g = matchGuide({
      status: 500,
      serverMessage: "boom",
      apiPath: "/api/unrelated-probe",
      method: "GET",
      route: "/unrelated-probe",
      search: "",
    } as never);
    expect(g.id).toBe("server-error");
  });
});
