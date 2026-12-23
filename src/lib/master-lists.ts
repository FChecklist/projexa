// Project Code: PRJX | Version: 0.4.0 (documented, not deployed) | Change ID: CHG-PRJX-20261223-OD11 | Date: 2026-12-23
// Purpose: OD-11 (owner UX standard row J1, rule R2). Vendor Type, vendor Trade and drawing
// Discipline were typed boxes. They are now dropdowns fed from a short master list, with
// "+ Add new…" for anything the list does not have yet.
//
// WHERE THE LIST COMES FROM (no database change):
//   1. a short starter list written here in code (the usual answers), then
//   2. every value this company has ALREADY saved (read from the records themselves:
//      the company's vendors, or the project's drawings).
// So an old typed value such as "Main contractor" is never lost: it shows up in the list and
// can be picked again. A value added with "+ Add new…" is saved on the record, so from then on
// it is part of the company's list too. A real per-company list table is an owner decision
// (see the OD-11 results file); nothing here needs one.
//
// The stored value keeps its shape: it is still the same plain text in the same field.

/** The dropdown entry that switches the field to a typed box. Never saved. */
export const ADD_NEW_OPTION = "__add_new__";
export const ADD_NEW_LABEL = "+ Add new…";
/** The first entry: these fields are optional, so "nothing chosen" is a real answer. */
export const NOT_SET_LABEL = "Not set";

/** Usual vendor types for a construction company. */
export const VENDOR_TYPE_SEED: readonly string[] = [
  "Subcontractor",
  "Supplier",
  "Labour contractor",
  "Consultant",
  "Service provider",
  "Manufacturer",
];

/** Usual vendor trades on a building site. */
export const VENDOR_TRADE_SEED: readonly string[] = [
  "Civil",
  "Electrical",
  "Plumbing",
  "HVAC",
  "Fire safety",
  "Carpentry",
  "Masonry",
  "Painting",
  "Flooring",
  "Glazing",
  "Steel and fabrication",
  "Waterproofing",
  "Interiors",
  "Landscaping",
];

/** Usual drawing disciplines (the old placeholder named the first three). */
export const DRAWING_DISCIPLINE_SEED: readonly string[] = [
  "Architectural",
  "Structural",
  "MEP",
  "Mechanical",
  "Electrical",
  "Plumbing",
  "Fire protection",
  "Civil",
  "Interior",
  "Landscape",
];

/**
 * The options a master-list dropdown shows, in order:
 *   - the starter list, in its own order;
 *   - then the values this company already saved, A to Z, skipping blanks and skipping any
 *     that only differ from an entry above by capital letters or spaces (so "electrical" does
 *     not sit next to "Electrical" and split the list);
 *   - and, if the record being edited holds a value that is not in the list EXACTLY as
 *     stored, that value first, so opening a form never hides or silently changes it.
 */
export function masterListOptions(
  seed: readonly string[],
  used: readonly (string | null | undefined)[],
  current?: string | null,
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const add = (raw: string | null | undefined) => {
    const v = (raw ?? "").trim();
    if (!v) return;
    const key = v.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(v);
  };
  seed.forEach(add);
  [...used]
    .map((u) => (u ?? "").trim())
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }))
    .forEach(add);
  // The current value is matched EXACTLY, not by the loose key above: a <select> only shows
  // a value that one of its options carries character for character.
  const cur = (current ?? "").trim();
  if (cur && !out.includes(cur)) out.unshift(cur);
  return out;
}

/**
 * What a choice in the dropdown does. "+ Add new…" opens the typed box with nothing in it;
 * every other entry (including "Not set", the empty string) is the value itself.
 */
export function applyMasterListChoice(choice: string): { value: string; adding: boolean } {
  if (choice === ADD_NEW_OPTION) return { value: "", adding: true };
  return { value: choice, adding: false };
}

type VendorLike = { vendorType?: string | null; trade?: string | null };

/** The company's vendor Type and Trade lists, from the company's own vendor records. */
export function vendorMasterLists(
  vendors: readonly VendorLike[],
  current?: { vendorType?: string | null; trade?: string | null },
): { types: string[]; trades: string[] } {
  return {
    types: masterListOptions(VENDOR_TYPE_SEED, vendors.map((v) => v.vendorType), current?.vendorType),
    trades: masterListOptions(VENDOR_TRADE_SEED, vendors.map((v) => v.trade), current?.trade),
  };
}

/** The Discipline list, from the drawings already saved on the project. */
export function disciplineOptions(
  drawings: readonly { discipline?: string | null }[],
  current?: string | null,
): string[] {
  return masterListOptions(DRAWING_DISCIPLINE_SEED, drawings.map((d) => d.discipline), current);
}
