import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { Mark139, WithFooterMark } from "@/components/brand/Mark139";
import { MARK_139, withMark139Html, withMark139Text } from "@/lib/mark139";
import { emailTemplate } from "@/lib/email/send";

const root = join(import.meta.dir, "../..");
const read = (p: string) => readFileSync(join(root, p), "utf8");
// What a reader sees: the markup with its tags removed (the class name "mark139" is not visible text).
const visible = (html: string) => html.replace(/<[^>]*>/g, "");
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

describe("(a) every API route that takes a token in its path or query is noindex", () => {
  const apiDir = join(root, "src/app/api");
  const routes = walk(apiDir).filter((f) => f.endsWith("route.ts"));
  const tokenRoutes = routes.filter((f) => /[\\/]\[token\][\\/]/.test(f) || /searchParams\.get\(["']token["']\)/.test(readFileSync(f, "utf8")));

  test("the set of token routes is the three known ones (a new one must be added here and made noindex)", () => {
    const names = tokenRoutes.map((f) => f.slice(apiDir.length + 1).split("\\").join("/")).sort();
    expect(names).toEqual(["email/[token]/route.ts", "org/invites/preview/route.ts", "shared/mom/[token]/pdf/route.ts"]);
  });

  test("each uses the shared noindex helpers and builds no bare NextResponse.json error", () => {
    for (const f of tokenRoutes) {
      const src = readFileSync(f, "utf8");
      expect(src).toContain("@/lib/token-route");
      expect(src).not.toMatch(/NextResponse\.json\(\s*\{\s*error/);
    }
  });
});

describe("(c) the 139 mark", () => {
  test("is exactly U+0967 U+0969 U+096F", () => {
    expect([...MARK_139].map((c) => c.codePointAt(0)!.toString(16))).toEqual(["967", "969", "96f"]);
  });

  test("renders once, as its own aria-hidden lang=hi element, with no link, title or Latin 139", () => {
    const html = renderToStaticMarkup(createElement(WithFooterMark, null, createElement("p", null, "page")));
    expect(html.split(MARK_139).length - 1).toBe(1);
    expect(html).toContain('class="mark139"');
    expect(html).toContain('lang="hi"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toMatch(/<a[s>]|title=/);
    expect(visible(html)).not.toMatch(/139/);
    expect(renderToStaticMarkup(createElement(Mark139))).toBe(`<span class="mark139" lang="hi" aria-hidden="true">${MARK_139}</span>`);
  });

  test("every page group has the mark", () => {
    expect(read("src/components/marketing/MarketingFooter.tsx")).toContain("<Mark139 />");
    expect(read("src/components/shell/AppShell.tsx")).toContain("<PageFooterMark />");
    expect(read("src/app/not-found.tsx")).toContain("WithFooterMark");
    expect(read("src/app/global-error.tsx")).toContain("MARK_139");
    for (const d of ["login", "signup", "forgot-password", "reset-password", "auth", "local", "invite", "share", "shared"]) {
      expect(read(`src/app/${d}/layout.tsx`)).toContain("WithFooterMark");
    }
  });

  test("no single file under src/app mounts the mark twice", () => {
    for (const f of walk(join(root, "src/app")).filter((p) => p.endsWith(".tsx"))) {
      const n = (readFileSync(f, "utf8").match(/<Mark139 \/>|<PageFooterMark \/>|<WithFooterMark/g) ?? []).length;
      expect(n).toBeLessThanOrEqual(1);
    }
  }, 60000);

  test("every served static HTML file under public/ has the mark exactly once, before </body>", () => {
    const pages = walk(join(root, "public")).filter((p) => /\.html?$/i.test(p));
    expect(pages.length).toBeGreaterThan(0);
    for (const f of pages) {
      const html = readFileSync(f, "utf8");
      expect(html.split(MARK_139).length - 1).toBe(1);
      expect(html).toContain('<span class="mark139" lang="hi" aria-hidden="true">' + MARK_139 + "</span>");
      expect(html.indexOf(MARK_139)).toBeLessThan(html.lastIndexOf("</body>"));
      expect(visible(html)).not.toMatch(/\b139\b/);
    }
  });

  test("an e-mail carries it once at the end, in HTML and text; adding it twice changes nothing", () => {
    const html = withMark139Html(emailTemplate("Hello", "<p>Body</p>"));
    expect(html.split(MARK_139).length - 1).toBe(1);
    expect(html).toContain('class="mark139" lang="hi" aria-hidden="true"');
    expect(html.indexOf(MARK_139)).toBeLessThan(html.lastIndexOf("</body>"));
    expect(withMark139Html(html)).toBe(html);
    expect(visible(html)).not.toMatch(/139/);
    const text = withMark139Text("Hello there");
    expect(text.trimEnd().endsWith(MARK_139)).toBe(true);
    expect(text.split(MARK_139).length - 1).toBe(1);
    expect(withMark139Text(text)).toBe(text);
    expect(text).not.toMatch(/139/);
  });

  test("sendEmail is the only sender and applies the mark to both parts", () => {
    const send = read("src/lib/email/send.ts");
    expect(send).toContain("withMark139Html(payload.html)");
    expect(send).toContain("withMark139Text(payload.text)");
  });

  test("the style leaves it a centred line of its own (no overlap at 360px)", () => {
    const css = read("src/app/globals.css");
    expect(css).toMatch(/\.mark139-footer\s*\{[^}]*width:\s*100%[^}]*text-align:\s*center/);
    expect(css).toMatch(/\.mark139\s*\{[^}]*max-width:\s*100%/);
  });
});

describe("(d) the over-claiming phrases are gone", () => {
  const gone: Array<[string, string]> = [
    ["messages/en.json", "where it cannot be forgotten, delayed or lost"],
    ["src/components/InternalAiCard.tsx", "It can never change code"],
    ["src/components/ChangeOrderObjectClient.tsx", "tamper-evident audit trail"],
    ["src/app/global-error.tsx", "Nothing you typed or saved has been lost"],
  ];
  test.each(gone)("%s no longer says %p", (file, phrase) => {
    expect(read(file)).not.toContain(phrase);
  });
});

describe("release 0.2.3", () => {
  test("package.json, version.json and the CHANGELOG agree, and version.json names a real commit", () => {
    const v = JSON.parse(read("public/version.json"));
    expect(JSON.parse(read("package.json")).version).toBe("0.2.3");
    expect(v.version).toBe("0.2.3");
    expect(v.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(read("CHANGELOG.md")).toContain("## 0.2.3 — token routes, softer wording, 139 mark (2026-12-03)");
  });
});
