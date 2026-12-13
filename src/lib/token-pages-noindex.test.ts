import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { metadata as invite } from "../app/invite/layout";
import { metadata as share } from "../app/share/layout";
import { metadata as shared } from "../app/shared/layout";

const app = join(import.meta.dir, "../app");

describe("token pages (/share/, /shared/, /invite/) are noindex", () => {
  test("each segment layout asks search engines not to index or follow", () => {
    for (const meta of [share, shared, invite]) expect(meta.robots).toEqual({ index: false, follow: false });
  });

  test("no page or nested layout below them overrides the robots setting", () => {
    for (const segment of ["share", "shared", "invite"]) {
      const files = readdirSync(join(app, segment), { recursive: true, encoding: "utf8" }).map((f) => f.split("\x5c").join("/"));
      expect(files.some((f) => f.endsWith("/page.tsx"))).toBe(true);
      for (const file of files.filter((f) => f !== "layout.tsx" && /(^|\/)(page|layout)\.tsx$/.test(f))) {
        expect(readFileSync(join(app, segment, file), "utf8")).not.toMatch(/\brobots\s*:|generateMetadata/);
      }
    }
  });
});
