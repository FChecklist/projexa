import { describe, expect, test } from "bun:test";
import { leftViewForPathname } from "./left-view-for-pathname";

const routes = { projects: "/projects", reports: "/reports", home: "/dashboard" };

// R-92: the left rail view must follow the pathname, not stay at whatever the last click set.
describe("leftViewForPathname (R-92)", () => {
  test("arriving at the Projects route (e.g. browser Back / a link) selects Projects", () => {
    expect(leftViewForPathname("/projects", "frequent", routes)).toBe("projects");
    expect(leftViewForPathname("/projects/abc?x=1", "home", routes)).toBe("projects");
  });

  test("arriving at the Reports route selects Reports", () => {
    expect(leftViewForPathname("/reports", "modules", routes)).toBe("reports");
  });

  test("leaving Reports for an ordinary screen drops the stale Reports highlight", () => {
    expect(leftViewForPathname("/permits", "reports", routes)).toBe("frequent");
  });

  test("leaving Projects for the home route lands on Home, not Projects", () => {
    expect(leftViewForPathname("/dashboard", "projects", routes)).toBe("home");
  });

  test("a view that legitimately lives on the home route is kept (Tasks, Modules, Dashboard)", () => {
    expect(leftViewForPathname("/dashboard", "tasks", routes)).toBe("tasks");
    expect(leftViewForPathname("/dashboard", "modules", routes)).toBe("modules");
    expect(leftViewForPathname("/dashboard", "dashboard", routes)).toBe("dashboard");
  });

  test("an ordinary screen leaves a route-less view alone", () => {
    expect(leftViewForPathname("/permits", "tasks", routes)).toBe("tasks");
    expect(leftViewForPathname("/permits", "frequent", routes)).toBe("frequent");
  });
});
