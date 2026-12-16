/// <reference types="bun-types" />
// PR 492 round 3 (audit A MAJOR). The guide text is checked as EXACT sentences, not with toContain, so a stray full stop
// inside a sentence (the regression "About 15 minutes. are left.") fails here. Each guide is resolved from the real catalogue.
// Plain English: "{serverMessage}" can sit in the middle of a sentence, and "{serverSentence}" is only for a server sentence that
// ends its own sentence. The tests below pin the exact text a reader sees.
import { describe, expect, test } from "bun:test";
import { catalogue } from "../catalogue";
import { resolveGuide } from "../match";
import type { GuideContext } from "../types";

function render(id: string, ctx: Partial<GuideContext>): string {
  const guide = catalogue.find((g) => g.id === id);
  if (!guide) throw new Error(`guide ${id} not in the catalogue`);
  return resolveGuide(guide, { method: "POST", route: "/", search: "", ...ctx } as GuideContext).what;
}

describe("exact guide sentences (round 3)", () => {
  test("g4-login-locked: the minutes sit mid-sentence, with no stray stop", () => {
    expect(render("g4-login-locked", { status: 429, code: "LOGIN_LOCKED", serverMessage: "15 minutes" })).toBe(
      "There were 5 wrong tries for this e-mail, so sign-in is paused for 15 minutes. About 15 minutes are left.",
    );
  });

  test("g4-login-code-not-arrived: the e-mail address sits mid-sentence, with no stray stop", () => {
    expect(render("g4-login-code-not-arrived", { status: 400, code: "LOGIN_CODE_NOT_ARRIVED", serverMessage: "a@example.com" })).toBe(
      "A code was sent to a@example.com more than a minute ago. It can take a few minutes.",
    );
  });

  test("materials stock guide: the server sentence gets its full stop before 'Nothing was saved.'", () => {
    expect(
      render("materials-issue-more-than-stock-server", {
        status: 400,
        apiPath: "/api/materials/issues",
        serverMessage: "Only 10 bags on hand",
        route: "/materials/issues/new",
      }),
    ).toBe("Only 10 bags on hand. Nothing was saved.");
  });

  test("materials stock guide: a server sentence that already has its stop gets no second one", () => {
    expect(
      render("materials-issue-more-than-stock-server", {
        status: 400,
        apiPath: "/api/materials/issues",
        serverMessage: "Only 10 bags on hand.",
        route: "/materials/issues/new",
      }),
    ).toBe("Only 10 bags on hand. Nothing was saved.");
  });
});

describe("a colon-ending server sentence gets a full stop, not a colon and a stop (round 3 B minor)", () => {
  test("materials stock guide: 'Only 10 bags on hand:' renders as one sentence", () => {
    expect(
      render("materials-issue-more-than-stock-server", {
        status: 400,
        apiPath: "/api/materials/issues",
        serverMessage: "Only 10 bags on hand:",
        route: "/materials/issues/new",
      }),
    ).toBe("Only 10 bags on hand. Nothing was saved.");
  });
});

// Round 5 (m3): server text is inserted as a literal. String.replace would expand "$&", "$'" and "$1" in a replacement string.
describe("server text is inserted literally (round 5 m3)", () => {
  test("'$&' in the server sentence comes out as typed", () => {
    expect(
      render("materials-issue-more-than-stock-server", {
        status: 400,
        apiPath: "/api/materials/issues",
        serverMessage: "Only 10 bags $& on hand",
        route: "/materials/issues/new",
      }),
    ).toBe("Only 10 bags $& on hand. Nothing was saved.");
  });
  test("'$1' and \"$'\" in a mid-sentence placeholder come out as typed", () => {
    expect(render("g4-login-code-not-arrived", { status: 400, code: "LOGIN_CODE_NOT_ARRIVED", serverMessage: "a$1$'@example.com" })).toBe(
      "A code was sent to a$1$'@example.com more than a minute ago. It can take a few minutes.",
    );
  });
});

// Round 6 (item 4): one pass over the template. Server text that contains a placeholder name is not filled a second time.
describe("the fill is a single pass (round 6 item 4)", () => {
  test("a server sentence containing '{serverMessage}' comes out literally", () => {
    expect(
      render("materials-issue-more-than-stock-server", {
        status: 400,
        apiPath: "/api/materials/issues",
        serverMessage: "Only {serverMessage} on hand",
        route: "/materials/issues/new",
      }),
    ).toBe("Only {serverMessage} on hand. Nothing was saved.");
  });
});
