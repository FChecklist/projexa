// R-92: M24Shell's pathname effect cleared the chain segments on navigation but never re-derived
// the left rail view, so the highlighted view could contradict the screen (browser Back onto
// /projects still showed Frequent; leaving /reports still showed Reports). This pure function maps
// the new pathname to the view; views with no route of their own (Tasks, Modules, Frequent,
// Dashboard, Home all share/ignore the home route) are kept.
import type { LeftViewId } from "@/components/shell/LeftScreenCompletion";
import { normalisePathname } from "@/lib/module-catalogue";

export type LeftViewRoutes = { projects: string; reports: string; home: string };

const SHARES_HOME_ROUTE: readonly LeftViewId[] = ["home", "dashboard", "modules", "tasks", "frequent"];

export function leftViewForPathname(pathname: string, current: LeftViewId, routes: LeftViewRoutes): LeftViewId {
  const path = normalisePathname(pathname);
  const on = (route: string) => path === route || path.startsWith(`${route}/`);
  if (on(routes.projects)) return "projects";
  if (on(routes.reports)) return "reports";
  if (on(routes.home)) return SHARES_HOME_ROUTE.includes(current) ? current : "home";
  // Some other screen: a view that owns a route has been left; the route-less ones stay.
  return current === "projects" || current === "reports" ? "frequent" : current;
}
