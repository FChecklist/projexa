/// <reference types="bun-types" />
// Phase 2 R-94: the Milestones tab could change only a milestone's status (changeStatus sent just {status}); name and target
// date -- which the local-first MilestoneEditScreen edits -- could not be edited. Each milestone now has an Edit control with
// name and target-date fields that PATCH the existing /api/milestones/[id] path. The fields are UNCONTROLLED on purpose: in
// this repo's test environment (React 19 + happy-dom) a controlled text input cannot be driven from a test (see
// MilestonesClient.test.tsx's header), and an uncontrolled one read on submit can.
import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof globalThis.document === "undefined") GlobalRegistrator.register();

import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";

const { default: MilestonesClient, buildMilestoneEditPayload } = await import("./MilestonesClient");

function jsonRes(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}
const MILESTONE = { id: "ms-1", name: "Foundation complete", description: null, targetDate: "2026-10-01", status: "planned" as const, completionPercentage: 40 };

afterEach(() => {
  cleanup();
  // @ts-expect-error -- test-only global fetch stub cleanup
  delete globalThis.fetch;
});

describe("buildMilestoneEditPayload", () => {
  test("sends only what changed, trimmed", () => {
    expect(buildMilestoneEditPayload(MILESTONE, "  Foundation done  ", "2026-10-01")).toEqual({ name: "Foundation done" });
    expect(buildMilestoneEditPayload(MILESTONE, "Foundation complete", "2026-11-15")).toEqual({ targetDate: "2026-11-15" });
    expect(buildMilestoneEditPayload(MILESTONE, "Foundation complete", "2026-10-01")).toEqual({});
  });
  test("a blank name is never sent (name is required) and a blank date is never sent as an empty string", () => {
    expect(buildMilestoneEditPayload(MILESTONE, "   ", "")).toEqual({});
  });
});

describe("MilestonesClient: edit name and target date (R-94)", () => {
  test("Edit opens name and date fields; Save PATCHes them and the new values are what the list shows after a re-fetch", async () => {
    let stored = { ...MILESTONE };
    const patches: Record<string, unknown>[] = [];
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/api/milestones/ms-1") && init?.method === "PATCH") {
        const body = JSON.parse(String(init.body));
        patches.push(body);
        stored = { ...stored, ...body };
        return jsonRes(stored);
      }
      if (url.includes("/api/milestones")) return jsonRes({ milestones: [stored] });
      throw new Error(`unexpected fetch in test: ${url}`);
    }) as typeof fetch;

    const { getByText, getByLabelText, getByRole } = render(<MilestonesClient projectId="proj-1" />);
    await waitFor(() => expect(getByText("Foundation complete")).toBeDefined());

    fireEvent.click(getByRole("button", { name: "Edit Foundation complete" }));
    const nameInput = getByLabelText("Name of Foundation complete") as HTMLInputElement;
    const dateInput = getByLabelText("Target date of Foundation complete") as HTMLInputElement;
    expect(nameInput.value).toBe("Foundation complete");
    expect(dateInput.value).toBe("2026-10-01");

    nameInput.value = "Foundation and plinth complete";
    dateInput.value = "2026-11-15";
    fireEvent.click(getByRole("button", { name: "Save changes to Foundation complete" }));

    await waitFor(() => expect(patches).toEqual([{ name: "Foundation and plinth complete", targetDate: "2026-11-15" }]));
    await waitFor(() => expect(getByText("Foundation and plinth complete")).toBeDefined());
    expect(getByText(/Target: 2026-11-15/)).toBeDefined();
  });
});
