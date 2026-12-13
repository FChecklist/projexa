import { describe, expect, test } from "bun:test";
import { shouldShowComposer } from "./composer-visibility";

// R-82: when the capability tree fails to load (fetchJsonNodes returns []), the composer must not stay visible.
describe("shouldShowComposer (R-82)", () => {
  test("hidden when the tree finished loading empty (load failed or nothing offered)", () => {
    expect(shouldShowComposer({ isThreadOpen: false, treeLoading: false, treeLength: 0 })).toBe(false);
  });

  test("shown when the tree loaded with nodes", () => {
    expect(shouldShowComposer({ isThreadOpen: false, treeLoading: false, treeLength: 3 })).toBe(true);
  });

  test("shown while the tree is still loading (no flash of nothing)", () => {
    expect(shouldShowComposer({ isThreadOpen: false, treeLoading: true, treeLength: 0 })).toBe(true);
  });

  test("hidden when a thread is open, as before", () => {
    expect(shouldShowComposer({ isThreadOpen: true, treeLoading: false, treeLength: 3 })).toBe(false);
  });
});
