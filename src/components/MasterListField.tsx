"use client";

// Project Code: PRJX | Version: 0.4.0 (documented, not deployed) | Change ID: CHG-PRJX-20261223-OD11 | Date: 2026-12-23
// Purpose: OD-11 (owner UX standard row J1, rule R2: a choice instead of typing). One dropdown
// used for vendor Type, vendor Trade and drawing Discipline, on the create screens and the
// edit modes alike, so the same field never behaves two ways.
//
// How it works, in plain words:
//   - The person picks from the list: "Not set", the usual answers, and every answer this
//     company has already saved (see src/lib/master-lists.ts).
//   - "+ Add new…" turns the field into a typed box for an answer the list does not have.
//     "Choose from the list" turns it back. What is typed is saved as-is, in the same field
//     as before, so it joins the company's list from then on.
//   - A value already saved on the record is always shown, even if it is not in the list,
//     so opening Edit never clears or changes it.
//
// The label is followed DIRECTLY by the control (no wrapper in between), the same shape every
// other field on these screens has, so "label, then its field" still finds it.
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ADD_NEW_LABEL, ADD_NEW_OPTION, NOT_SET_LABEL, applyMasterListChoice } from "@/lib/master-lists";

// 44 px high (h-11): a finger-sized target (rule R5), on a laptop-first screen too.
const CONTROL_CLASS =
  "border-input flex h-11 w-full min-w-0 rounded-md border bg-transparent px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] md:text-sm";

export default function MasterListField({
  id,
  label,
  value,
  onChange,
  options,
  addPlaceholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** The master list (src/lib/master-lists.ts). The current value is added if it is missing. */
  options: readonly string[];
  /** Shown in the typed box after "+ Add new…", e.g. "Type the new trade". */
  addPlaceholder: string;
}) {
  const [adding, setAdding] = useState(false);
  // Never hide what the record already holds: a value outside the list is shown first.
  const shown = value && !options.includes(value) ? [value, ...options] : [...options];

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {adding ? (
        <Input
          id={id}
          autoFocus
          className="h-11"
          value={value}
          placeholder={addPlaceholder}
          onChange={(e) => onChange(e.target.value)}
          // Left empty, the typed box has nothing to add: go back to the list.
          onBlur={() => { if (!value.trim()) setAdding(false); }}
        />
      ) : (
        <select
          id={id}
          className={CONTROL_CLASS}
          value={value}
          onChange={(e) => {
            const next = applyMasterListChoice(e.target.value);
            onChange(next.value);
            setAdding(next.adding);
          }}
        >
          <option value="">{NOT_SET_LABEL}</option>
          {shown.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
          <option value={ADD_NEW_OPTION}>{ADD_NEW_LABEL}</option>
        </select>
      )}
      {adding && (
        <button
          type="button"
          className="min-h-11 text-[12.5px] font-medium underline"
          onClick={() => setAdding(false)}
        >
          Choose from the list
        </button>
      )}
    </div>
  );
}
