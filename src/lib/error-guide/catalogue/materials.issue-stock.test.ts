/// <reference types="bun-types" />
// Issuing more than is in stock: when the stock figure had not loaded yet the form cannot refuse it itself and the SERVER's 400 ("Only 10 bags on hand.")
// reached the person as the generic "Please correct the entry". It must be the stock guide either way. Found by the live guided-errors run 2026-10-21 (M6).
import { describe, expect, test } from "bun:test";
import { matchGuide, resolveGuide } from "../match";

describe("issue more than is in stock", () => {
  const server = { status: 400, serverMessage: "Only 10 bags on hand", apiPath: "/api/materials/issues", method: "POST", route: "/materials/issues/new", search: "" };
  test("the server's own refusal gets the stock guide", () => {
    expect(matchGuide(server as never).id).toBe("materials-issue-more-than-stock-server");
  });
  test("the form's own refusal still gets the stock guide", () => {
    expect(matchGuide({ code: "ISSUE_EXCEEDS_STOCK", field: "quantity", serverMessage: "Only 10 bags on hand, so 50 cannot be issued.", route: "/materials/issues/new", search: "" } as never).id).toBe("materials-issue-more-than-stock");
  });
});

// Round-2 minor: the stock guide's sentence must read "Only 10 bags on hand. Nothing was saved." (a full stop between the
// server's sentence and the guide's own), and a server sentence that already ends in a stop must not get a second one.
describe("the stock guide sentence has its full stop", () => {
  test("upstream text without a final stop gets one before 'Nothing was saved.'", () => {
    const ctx = { status: 400, serverMessage: "Only 10 bags on hand", apiPath: "/api/materials/issues", method: "POST", route: "/materials/issues/new", search: "" };
    expect(resolveGuide(matchGuide(ctx as never), ctx as never).what).toBe("Only 10 bags on hand. Nothing was saved.");
  });
  test("upstream text that already ends in a stop is not given a second one", () => {
    const ctx = { status: 400, serverMessage: "Only 10 bags on hand.", apiPath: "/api/materials/issues", method: "POST", route: "/materials/issues/new", search: "" };
    expect(resolveGuide(matchGuide(ctx as never), ctx as never).what).toBe("Only 10 bags on hand. Nothing was saved.");
  });
});

// PR 492 round 3 (audit B minor): the stock guide must NOT match a generic 400 from the issues route. Without this, the
// messageRegex on materials-issue-more-than-stock-server could be removed and every test here would stay green.
describe("the stock guide matches only the stock refusal", () => {
  test("a generic 400 from /api/materials/issues does not get a stock guide", () => {
    const id = matchGuide({ status: 400, serverMessage: "Quantity is required", apiPath: "/api/materials/issues", method: "POST", route: "/materials/issues/new", search: "" } as never).id;
    expect(id).not.toBe("materials-issue-more-than-stock-server");
    expect(id).not.toBe("materials-issue-more-than-stock");
  });
});
