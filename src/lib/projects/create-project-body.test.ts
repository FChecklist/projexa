import { describe, expect, test } from "bun:test";
import { checkCreateProjectBody } from "./create-project-body";

describe("POST /api/projects body check", () => {
  test("a text name is accepted and sent as typed", () => {
    const r = checkCreateProjectBody({ name: "Fit-out Flat 4", budget: 5 });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.body).toEqual({ name: "Fit-out Flat 4", budget: 5 });
  });
  test("a numeric name is refused with the name field named (was a 500 from the backend)", () => {
    expect(checkCreateProjectBody({ name: 12345 })).toEqual({ ok: false, error: "name is required" });
  });
  test("a blank or missing name is refused", () => {
    expect(checkCreateProjectBody({ name: "   " }).ok).toBe(false);
    expect(checkCreateProjectBody({}).ok).toBe(false);
  });
  test("a body that is not an object is refused", () => {
    expect(checkCreateProjectBody(null).ok).toBe(false);
    expect(checkCreateProjectBody(["x"]).ok).toBe(false);
    expect(checkCreateProjectBody("name").ok).toBe(false);
  });
  test("S-C2 NEW-3: an unknown key on the create body is refused, the four form fields pass", () => {
    expect(checkCreateProjectBody({ name: "Tower A", description: "d", startDate: "2026-01-01", targetDate: "2026-12-31" }).ok).toBe(true);
    expect(checkCreateProjectBody({ name: "Tower A", organizationId: "o2" })).toEqual({ ok: false, error: "Unsupported field: organizationId" });
  });
});
