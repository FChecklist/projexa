import { describe, expect, test } from "bun:test";
import { dispatchFailure } from "./dispatch-failure";

// R-91: a network failure on a write must not surface as raw "Failed to fetch" and must offer a retry.
describe("dispatchFailure (R-91)", () => {
  test("a network TypeError maps to the 'may have been saved, check the list' wording and is retryable", () => {
    const f = dispatchFailure(new TypeError("Failed to fetch"));
    expect(f.message).not.toContain("Failed to fetch");
    expect(f.message).toContain("may have been saved");
    expect(f.message).toContain("check the list");
    expect(f.retryable).toBe(true);
  });

  test("a backend message passes through unchanged and is not auto-retryable", () => {
    const f = dispatchFailure(new Error("codeReference must be one of: a, b"));
    expect(f.message).toBe("codeReference must be one of: a, b");
    expect(f.retryable).toBe(false);
  });

  test("a non-Error throw falls back to the generic sentence", () => {
    expect(dispatchFailure("boom").message).toBe("Couldn't reach the construction assistant — try again");
  });
});
