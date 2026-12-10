import { describe, expect, test } from "bun:test";
import { checkCreateProjectBody } from "./create-project-body";

describe("POST /api/projects body check", () => {
  test("a text name is accepted and trimmed", () => {
    const r = checkCreateProjectBody({ name: "  Fit-out Flat 4  " });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.body.name).toBe("Fit-out Flat 4");
  });
  test("a numeric name is refused with the name field named (was a 500 from the backend)", () => {
    expect(checkCreateProjectBody({ name: 12345 })).toEqual({ ok: false, field: "name", error: "name is required" });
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
});
