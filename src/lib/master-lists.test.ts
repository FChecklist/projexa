/// <reference types="bun-types" />
// Project Code: PRJX | Version: 0.4.0 | Change ID: CHG-PRJX-20261223-OD11 | Date: 2026-12-23
// OD-11 (row J1, rule R2): the master lists behind the vendor Type, vendor Trade and drawing
// Discipline dropdowns. The rule that matters most: an answer someone already typed in the old
// free-text box is never lost -- it is in the list, and a record holding it still shows it.
import { describe, expect, test } from "bun:test";
import {
  ADD_NEW_OPTION,
  DRAWING_DISCIPLINE_SEED,
  VENDOR_TRADE_SEED,
  VENDOR_TYPE_SEED,
  applyMasterListChoice,
  disciplineOptions,
  masterListOptions,
  vendorMasterLists,
} from "./master-lists";

describe("the starter lists", () => {
  test("carry the words the old placeholders suggested, so the usual answer is one pick away", () => {
    expect(VENDOR_TYPE_SEED).toContain("Subcontractor");
    expect(VENDOR_TRADE_SEED).toContain("Electrical");
    for (const d of ["Architectural", "Structural", "MEP"]) expect(DRAWING_DISCIPLINE_SEED).toContain(d);
  });

  test("are short (a master list, not a catalogue) and have no repeats", () => {
    for (const list of [VENDOR_TYPE_SEED, VENDOR_TRADE_SEED, DRAWING_DISCIPLINE_SEED]) {
      expect(list.length).toBeLessThanOrEqual(15);
      expect(new Set(list.map((v) => v.toLowerCase())).size).toBe(list.length);
    }
  });
});

describe("masterListOptions", () => {
  test("starter list first, then the company's own saved answers A to Z", () => {
    expect(masterListOptions(["B", "A"], ["Zinc works", "Main contractor"])).toEqual(["B", "A", "Main contractor", "Zinc works"]);
  });

  test("an old free-text answer stays selectable as an entry of its own", () => {
    expect(masterListOptions(VENDOR_TYPE_SEED, ["Main contractor"])).toContain("Main contractor");
  });

  test("blanks, spaces and case-only repeats do not split the list", () => {
    expect(masterListOptions(["Electrical"], ["", "  ", null, undefined, "electrical", " Electrical ", "Tiling", "tiling"])).toEqual([
      "Electrical",
      "Tiling",
    ]);
  });

  test("the record's own value is always offered EXACTLY as stored, first, even when only its case differs", () => {
    expect(masterListOptions(["Electrical"], [], "electrical")).toEqual(["electrical", "Electrical"]);
    expect(masterListOptions(["Electrical"], [], "Electrical")).toEqual(["Electrical"]);
    expect(masterListOptions(["Electrical"], [], "")).toEqual(["Electrical"]);
  });
});

describe("applyMasterListChoice", () => {
  test("'+ Add new…' opens an empty typed box and is never saved as a value", () => {
    expect(applyMasterListChoice(ADD_NEW_OPTION)).toEqual({ value: "", adding: true });
  });

  test("any other entry is the value itself; 'Not set' is the empty value", () => {
    expect(applyMasterListChoice("Electrical")).toEqual({ value: "Electrical", adding: false });
    expect(applyMasterListChoice("")).toEqual({ value: "", adding: false });
  });
});

describe("vendorMasterLists and disciplineOptions", () => {
  test("Type and Trade are read from the company's own vendor records", () => {
    const lists = vendorMasterLists([
      { vendorType: "Main contractor", trade: "Lift installation" },
      { vendorType: null, trade: null },
    ]);
    expect(lists.types).toContain("Main contractor");
    expect(lists.types).toContain("Subcontractor");
    expect(lists.trades).toContain("Lift installation");
    expect(lists.trades).toContain("Electrical");
  });

  test("Discipline is read from the project's drawings", () => {
    const list = disciplineOptions([{ discipline: "Facade" }, { discipline: null }]);
    expect(list).toContain("Facade");
    expect(list.slice(0, 3)).toEqual(["Architectural", "Structural", "MEP"]);
  });
});
