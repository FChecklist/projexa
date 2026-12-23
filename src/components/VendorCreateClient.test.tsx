/// <reference types="bun-types" />
// Project Code: PRJX | Version: 0.4.0 | Change ID: CHG-PRJX-20261223-OD11 | Date: 2026-12-23
// OD-11 (row J1, rule R2). Before this change vendor Type and Trade were typed boxes
// (placeholders "e.g. Subcontractor" / "e.g. Electrical"); these tests fail on that version
// because the fields are <input>, not <select>. Now each is a dropdown of the usual answers
// plus every Type / Trade the company's vendors already carry, with "+ Add new…".
import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof globalThis.document === "undefined") GlobalRegistrator.register();

import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import { cleanup, render, waitFor } from "@testing-library/react";

const push = mock((_: string) => {});
const realNavigation = await import("next/navigation");
mock.module("next/navigation", () => ({ ...realNavigation, useRouter: () => ({ push }) }));

const VendorCreateClient = (await import("./VendorCreateClient")).default;

const realFetch = globalThis.fetch;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

let vendorsAnswer: () => Response = () => json({ vendors: [] });

beforeEach(() => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes("/api/vendors")) return vendorsAnswer();
    if (url.includes("/api/organization")) return json({ role: "owner", organization: { country: "AE" } });
    return json({});
  }) as unknown as typeof fetch;
});

afterEach(() => {
  cleanup();
  push.mockClear();
  globalThis.fetch = realFetch;
  vendorsAnswer = () => json({ vendors: [] });
});

function options(select: HTMLSelectElement): string[] {
  return Array.from(select.options).map((o) => o.textContent ?? "");
}

describe("VendorCreateClient Type and Trade (OD-11)", () => {
  test("both are dropdowns with the usual answers and + Add new…, not typed boxes", () => {
    const view = render(<VendorCreateClient />);
    const type = view.getByLabelText("Type (optional)") as HTMLSelectElement;
    const trade = view.getByLabelText("Trade (optional)") as HTMLSelectElement;
    expect(type.tagName).toBe("SELECT");
    expect(trade.tagName).toBe("SELECT");
    expect(options(type)).toContain("Subcontractor");
    expect(options(trade)).toContain("Electrical");
    expect(options(type).at(-1)).toBe("+ Add new…");
    expect(options(trade).at(-1)).toBe("+ Add new…");
    // Optional fields start on "Not set": nothing is chosen for the user.
    expect(type.value).toBe("");
    expect(trade.value).toBe("");
  });

  test("old typed values on the company's vendors are offered as entries", async () => {
    vendorsAnswer = () => json({ vendors: [{ vendorType: "Main contractor", trade: "Lift installation" }] });
    const view = render(<VendorCreateClient />);
    await waitFor(() => expect(options(view.getByLabelText("Type (optional)") as HTMLSelectElement)).toContain("Main contractor"));
    expect(options(view.getByLabelText("Trade (optional)") as HTMLSelectElement)).toContain("Lift installation");
  });

  test("a failed vendor read still leaves the usual answers (it never blocks adding a vendor)", async () => {
    vendorsAnswer = () => json({ error: "VERIDIAN did not respond" }, 502);
    const view = render(<VendorCreateClient />);
    await new Promise((r) => setTimeout(r, 20));
    expect(options(view.getByLabelText("Type (optional)") as HTMLSelectElement)).toContain("Subcontractor");
  });
});
