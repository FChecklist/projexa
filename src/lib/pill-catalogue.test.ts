/// <reference types="bun-types" />
// R67 WS-A (A-11, A-12, A-14). Three properties are worth guarding here,
// because all three are invisible to a reader and all three have regressed in
// this composer before:
//
//  1. THE LIST IS FROZEN AND IS HANDED OUT BY IDENTITY (A-14). The defect this
//     replaces pulled the last-clicked pill to the front and kept that order
//     across routes, so the same control sat somewhere different on every
//     screen. Asserting "two calls agree" is not enough -- a future caller
//     could still sort a copy. Asserting the SAME FROZEN ARRAY is.
//  2. EVERY PILL GOES SOMEWHERE (A-11/A-12). No entry renders without a
//     destination, and the four kit pills with no PROJEXA screen are gone.
//  3. THE SHORTCUTS ARE UNIQUE AND NEED THE MODIFIER (A-12). A bare letter
//     would make the composer's textarea unusable.

import { describe, test, expect } from "bun:test";
import {
  PILL_CATALOGUE,
  SHORTCUT_MODIFIER,
  matchPillShortcut,
  pillCatalogue,
  pillEntryById,
  shortcutLabel,
} from "./pill-catalogue";
import { SUMEET_MODULE_ORDER } from "./card-catalogue";
import { MODULE_CATALOGUE } from "./module-catalogue";

// Owner directive, 2026-09-30 (Sumeet's 111 requirements scoping): "budgets"
// is in SUMEET_MODULE_ORDER (card-catalogue.ts, unchanged by this scoping --
// it is a historical ordering artifact, not a visibility flag) but is ALSO
// one of the 25 modules module-catalogue.ts now marks `hidden` -- it is the
// ERP fiscal-year screen (R67 D-62), not R-C09's own BOQ budget %, which
// lives on "scope". PILL_CATALOGUE drops any hidden module's pill entirely
// (see pill-catalogue.ts's targetIsHiddenModule), so the rendered list is
// SUMEET_MODULE_ORDER minus its own hidden entries, not the raw array.
const VISIBLE_SUMEET_ORDER = SUMEET_MODULE_ORDER.filter(
  (id) => !MODULE_CATALOGUE.find((m) => m.id === id)?.hidden
);

describe("PILL_CATALOGUE -- fixed, frozen, and handed out by identity", () => {
  test("pillCatalogue() returns the very same array every time", () => {
    expect(pillCatalogue()).toBe(PILL_CATALOGUE);
    expect(pillCatalogue()).toBe(pillCatalogue());
  });

  test("the array and every entry in it are frozen", () => {
    expect(Object.isFrozen(PILL_CATALOGUE)).toBe(true);
    for (const entry of PILL_CATALOGUE) expect(Object.isFrozen(entry)).toBe(true);
  });

  test("a caller cannot push, splice or re-order it in place", () => {
    const before = PILL_CATALOGUE.map((e) => e.id);
    // A frozen array rejects mutation silently in sloppy mode and throws in
    // strict mode; either way the order must survive the attempt.
    try {
      (PILL_CATALOGUE as PillEntryArray).push({ id: "x" });
    } catch {
      /* expected under strict mode */
    }
    try {
      (PILL_CATALOGUE as PillEntryArray).reverse();
    } catch {
      /* expected under strict mode */
    }
    expect(PILL_CATALOGUE.map((e) => e.id)).toEqual(before);
  });

  test("Sumeet's visible modules come first, in his order (A-14: never usage)", () => {
    // Not literally "eleven" any more -- 2026-09-30 (Sumeet's 111 requirements
    // scoping) hid "budgets" out of the eleven SUMEET_MODULE_ORDER names, so
    // ten of the original eleven render here. See VISIBLE_SUMEET_ORDER above.
    expect(PILL_CATALOGUE.slice(0, VISIBLE_SUMEET_ORDER.length).map((e) => e.moduleId)).toEqual(VISIBLE_SUMEET_ORDER);
    expect(PILL_CATALOGUE[0].label).toBe("Permits");
    expect(PILL_CATALOGUE[VISIBLE_SUMEET_ORDER.length - 1].label).toBe("Reports");
  });

  test("'budgets' itself does not render -- it is hidden (2026-09-30 scoping)", () => {
    expect(PILL_CATALOGUE.some((e) => e.moduleId === "budgets")).toBe(false);
  });

  test("'Other — type it' immediately follows Sumeet's visible modules and its destination is the box", () => {
    const idx = VISIBLE_SUMEET_ORDER.length;
    expect(PILL_CATALOGUE[idx].id).toBe("other");
    expect(PILL_CATALOGUE[idx].destination).toBe("input");
  });
});

describe("every pill has a wired destination (A-11 / A-12 / A-17)", () => {
  test("nothing renders without one", () => {
    for (const entry of PILL_CATALOGUE) {
      expect(["module", "view", "rail", "input", "platform"]).toContain(entry.destination);
      // A-17: the destination is DATA on the entry, not a branch in a handler.
      if (entry.destination !== "input") expect(entry.target).not.toBeNull();
    }
  });

  test("R-81: no entry has the 'platform' destination -- Email and Teams do not render as non-controls", () => {
    expect(PILL_CATALOGUE.filter((e) => e.destination === "platform")).toEqual([]);
    expect(pillEntryById("platform.email")).toBeNull();
    expect(pillEntryById("platform.teams")).toBeNull();
  });

  test("A-17 supersedes A-11 for Policies and Department: they are back, with real view destinations", () => {
    // A-11 dropped Email / Policies / Department / Teams because none of them
    // had a wired destination and four permanent non-controls in a list of
    // twenty is worse than four absences. A-17 gives all four one -- two turned
    // out to have shipped PROJEXA screens, and the other two get the VERIDIAN
    // link -- so the rule that kept them out ("no destination, no render") is
    // the same rule that now puts them back.
    expect(pillEntryById("platform.policies")?.destination).toBe("view");
    expect(pillEntryById("platform.department")?.destination).toBe("view");
  });

  test("a module pill points at a module that exists", () => {
    const modulePills = PILL_CATALOGUE.filter((e) => e.destination === "module");
    expect(modulePills.length).toBeGreaterThan(10);
    const broken = modulePills
      .filter((e) => !MODULE_CATALOGUE.some((m) => m.id === (e.target as { moduleId?: string })?.moduleId))
      .map((e) => e.id);
    expect(broken).toEqual([]);
  });

  test("Task Master and To Do appear once, as the kit's own merged 'Tasks'", () => {
    expect(PILL_CATALOGUE.filter((e) => e.label === "Tasks").length).toBe(1);
    expect(PILL_CATALOGUE.some((e) => e.label === "Task Master")).toBe(false);
    expect(PILL_CATALOGUE.some((e) => e.label === "To Do")).toBe(false);
  });

  test("D-10: a demoted universal pill still reaches the same destination", () => {
    // The Platform group is what makes the demotion safe -- these names must
    // still be here, and still resolve to a real module.
    expect(pillEntryById("platform.minutes_of_meeting")?.moduleId).toBe("moms");
    expect(pillEntryById("platform.calendar")?.moduleId).toBe("schedule");
  });

  test("2026-09-30 (Sumeet's 111 requirements scoping) supersedes D-10 for exactly these two: Customers and Vendors are hidden modules now, so the platform pill that used to demote-but-keep them is gone rather than pointing at a screen this build no longer offers", () => {
    expect(MODULE_CATALOGUE.find((m) => m.id === "customers")?.hidden).toBe(true);
    expect(MODULE_CATALOGUE.find((m) => m.id === "vendors")?.hidden).toBe(true);
    expect(pillEntryById("platform.customers")).toBeNull();
    expect(pillEntryById("platform.vendors")).toBeNull();
  });

  test("'Projects' survives as a pointer at the rail, not as a dead end", () => {
    const projects = pillEntryById("platform.projects");
    expect(projects?.destination).toBe("rail");
    expect(projects?.note).toBe("pick one in the top rail");
    // The disabling flag is the caller's ("you are here"), never set here.
    expect(projects?.unavailable).toBeUndefined();
  });

  test("no entry is listed twice", () => {
    const ids = PILL_CATALOGUE.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("key hints (A-12)", () => {
  test("every pill has one and no two share a letter", () => {
    const hints = PILL_CATALOGUE.map((e) => e.keyHint);
    expect(hints.every((h) => typeof h === "string" && h.length === 1)).toBe(true);
    expect(new Set(hints).size).toBe(hints.length);
  });

  test("the obvious ones are the obvious letters", () => {
    expect(pillEntryById("permits")?.keyHint).toBe("P");
    expect(pillEntryById("drawings")?.keyHint).toBe("D");
    expect(pillEntryById("moms")?.keyHint).toBe("M");
    expect(pillEntryById("scope")?.keyHint).toBe("S");
  });

  test("the rendered hint names the modifier, because the chord needs it", () => {
    expect(shortcutLabel({ keyHint: "P" })).toBe(`${SHORTCUT_MODIFIER}+P`);
    expect(shortcutLabel({ keyHint: null })).toBeNull();
  });

  test("Alt+P is Permits", () => {
    expect(matchPillShortcut({ key: "p", altKey: true })?.id).toBe("permits");
    expect(matchPillShortcut({ key: "P", altKey: true })?.id).toBe("permits");
  });

  test("a BARE letter is never a shortcut -- the box must stay typeable", () => {
    expect(matchPillShortcut({ key: "p", altKey: false })).toBeNull();
  });

  test("Ctrl+Alt and Cmd+Alt are the browser's, not ours", () => {
    expect(matchPillShortcut({ key: "p", altKey: true, ctrlKey: true })).toBeNull();
    expect(matchPillShortcut({ key: "p", altKey: true, metaKey: true })).toBeNull();
  });

  test("a non-letter key matches nothing", () => {
    expect(matchPillShortcut({ key: "Enter", altKey: true })).toBeNull();
    expect(matchPillShortcut({ key: "1", altKey: true })).toBeNull();
  });

  test("the PHYSICAL key wins: macOS reports Alt+P as 'π' and must still work", () => {
    expect(matchPillShortcut({ key: "π", code: "KeyP", altKey: true })?.id).toBe("permits");
  });

  test("a code that is not a letter key falls back to the reported key", () => {
    expect(matchPillShortcut({ key: "p", code: "Digit1", altKey: true })?.id).toBe("permits");
  });
});

/** Only so the frozen-array test can attempt a mutation without `any`. */
type PillEntryArray = { push: (x: unknown) => number; reverse: () => unknown };
