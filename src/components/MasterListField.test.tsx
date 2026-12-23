/// <reference types="bun-types" />
// Project Code: PRJX | Version: 0.4.0 | Change ID: CHG-PRJX-20261223-OD11 | Date: 2026-12-23
// OD-11 (row J1, rules R2 and R5): the shared dropdown behind vendor Type, vendor Trade and
// drawing Discipline. It must be a real choice control (not a typed box), offer "Not set" and
// "+ Add new…", be finger-sized, and never hide a value the record already holds.
import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof globalThis.document === "undefined") GlobalRegistrator.register();

import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, render } from "@testing-library/react";
import MasterListField from "./MasterListField";
import { ADD_NEW_LABEL, NOT_SET_LABEL } from "@/lib/master-lists";

afterEach(() => cleanup());

function optionTexts(select: HTMLSelectElement): string[] {
  return Array.from(select.options).map((o) => o.textContent ?? "");
}

describe("MasterListField", () => {
  test("is a dropdown: Not set, the list, then + Add new…", () => {
    const view = render(
      <MasterListField id="t" label="Trade (optional)" value="" onChange={() => {}} options={["Civil", "Electrical"]} addPlaceholder="Type the new trade" />
    );
    const select = view.getByLabelText("Trade (optional)") as HTMLSelectElement;
    expect(select.tagName).toBe("SELECT");
    expect(optionTexts(select)).toEqual([NOT_SET_LABEL, "Civil", "Electrical", ADD_NEW_LABEL]);
    expect(select.value).toBe("");
  });

  test("an old typed value that is not in the list still shows, selected", () => {
    const view = render(
      <MasterListField id="t" label="Type" value="Main contractor" onChange={() => {}} options={["Subcontractor"]} addPlaceholder="x" />
    );
    const select = view.getByLabelText("Type") as HTMLSelectElement;
    expect(select.value).toBe("Main contractor");
    expect(optionTexts(select)).toContain("Main contractor");
  });

  test("the control is 44 px high (h-11), a finger-sized target", () => {
    const view = render(<MasterListField id="t" label="Type" value="" onChange={() => {}} options={[]} addPlaceholder="x" />);
    expect((view.getByLabelText("Type") as HTMLSelectElement).className).toContain("h-11");
  });

  test("the label is followed directly by its control (the shape the e2e field helper reads)", () => {
    const view = render(<MasterListField id="t" label="Type" value="" onChange={() => {}} options={[]} addPlaceholder="x" />);
    const label = view.getByText("Type");
    expect(label.tagName).toBe("LABEL");
    expect(label.nextElementSibling?.tagName).toBe("SELECT");
  });
});
