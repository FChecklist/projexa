import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { requiresAuthenticatedPage } from "./authz/page-access";
import { STATIC_PUBLIC_ROUTES } from "./public-page-cache";

const ORIGIN = "https://projects.projexa-ai.com";
const read = (name: string) => readFileSync(join(import.meta.dir, "../../public", name), "utf8").replace(/\r/g, "");

describe("search files (/robots.txt, /sitemap.xml)", () => {
  test("a signed-out visitor is not sent to /login for either file", () => {
    for (const path of ["/robots.txt", "/sitemap.xml"]) expect(requiresAuthenticatedPage(path)).toBe(false);
  });

  test("robots.txt blocks nothing and names the sitemap", () => {
    const robots = read("robots.txt");
    expect(robots).toBe(`User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
    expect(robots).not.toContain("Disallow");
  });

  test("the sitemap lists exactly the public marketing pages, on the live host", () => {
    const locs = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual(STATIC_PUBLIC_ROUTES.map((path) => `${ORIGIN}${path}`));
    for (const path of STATIC_PUBLIC_ROUTES) expect(requiresAuthenticatedPage(path)).toBe(false);
  });
});
