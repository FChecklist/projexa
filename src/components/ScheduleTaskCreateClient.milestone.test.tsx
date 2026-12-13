/// <reference types="bun-types" />
// Phase 2 R-94 (second half): ScheduleTaskCreateClient never wrote milestoneId, so an activity could not be linked to a
// milestone when it was created -- the link the Milestones tab's derived completion percentage is computed from. The form now
// offers the project's milestones and, when one is chosen, links the new activity to it through the existing
// PATCH /api/schedule/tasks/[id] path (VERIDIAN's activity create accepts no milestoneId; its update does).
//
// The title and start date are put into the form through the form's own session draft (a controlled text input cannot be
// typed into under happy-dom -- see ScheduleTaskCreateClient.test.tsx's header); the Milestone control is a native <select>.
import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof globalThis.document === "undefined") GlobalRegistrator.register();

import { afterEach, describe, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";

const replace = mock((_href: string) => {});
mock.module("next/navigation", () => ({ useRouter: () => ({ push: () => {}, replace, prefetch: () => {}, back: () => {} }) }));

const ScheduleTaskCreateClient = (await import("./ScheduleTaskCreateClient")).default;

function jsonRes(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

const calls: { url: string; method: string; body: Record<string, unknown> | null }[] = [];

function install() {
  calls.length = 0;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.toString();
    const method = init?.method ?? "GET";
    const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : null;
    calls.push({ url, method, body });
    if (url.includes("/api/schedule/types")) return jsonRes({ types: [{ id: "type-task", name: "Task", isDefault: true }] });
    if (url.includes("/api/milestones")) return jsonRes({ milestones: [{ id: "ms-1", name: "Foundation complete", targetDate: "2026-10-01", status: "planned", completionPercentage: 0, description: null }] });
    if (url.includes("/api/scope/b1")) return jsonRes({ id: "b1", lineItems: [] });
    if (url.includes("/api/scope")) return jsonRes({ boqs: [] });
    if (url.includes("/api/schedule/tasks/task-1") && method === "PATCH") return jsonRes({ id: "task-1", milestoneId: body?.milestoneId ?? null });
    if (url.includes("/api/schedule/tasks") && method === "POST") return jsonRes({ id: "task-1" }, 201);
    if (url.includes("/api/schedule/tasks")) return jsonRes({ tasks: [] });
    throw new Error(`unexpected fetch in test: ${method} ${url}`);
  }) as typeof fetch;
}

function seedDraft(values: Record<string, string>) {
  sessionStorage.setItem("px-draft:task-new:proj-cedar", JSON.stringify({ savedAt: Date.now(), value: values }));
}

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  replace.mockClear();
});

describe("ScheduleTaskCreateClient: link the new activity to a milestone (R-94)", () => {
  test("a Milestone control lists the project's milestones", async () => {
    install();
    const { container } = render(<ScheduleTaskCreateClient projectId="proj-cedar" />);
    await waitFor(() => expect(container.querySelector("#milestoneId")).not.toBeNull());
    await waitFor(() => expect(container.textContent).toContain("Foundation complete"));
  });

  test("choosing a milestone saves the task, then links it: PATCH /api/schedule/tasks/[id] carries the milestoneId", async () => {
    install();
    seedDraft({ title: "Pour footings", startDate: "2026-09-20", priority: "no_priority", milestoneId: "ms-1" });
    const { container } = render(<ScheduleTaskCreateClient projectId="proj-cedar" />);
    await waitFor(() => expect((container.querySelector("#milestoneId") as HTMLSelectElement).value).toBe("ms-1"));
    const save = [...container.querySelectorAll("button")].find((b) => b.textContent?.startsWith("Save")) as HTMLButtonElement;
    await waitFor(() => expect(save.disabled).toBe(false));
    fireEvent.click(save);

    await waitFor(() => expect(calls.some((c) => c.method === "PATCH")).toBe(true));
    const post = calls.find((c) => c.method === "POST" && c.url.includes("/api/schedule/tasks"))!;
    expect(post.body).toMatchObject({ projectId: "proj-cedar", title: "Pour footings" });
    const patch = calls.find((c) => c.method === "PATCH")!;
    expect(patch.url).toContain("/api/schedule/tasks/task-1");
    expect(patch.body).toEqual({ milestoneId: "ms-1" });
    await waitFor(() => expect(replace).toHaveBeenCalledTimes(1));
  });

  test("no milestone chosen: the task is saved and no link request is made", async () => {
    install();
    seedDraft({ title: "Pour footings", startDate: "2026-09-20", priority: "no_priority" });
    const { container } = render(<ScheduleTaskCreateClient projectId="proj-cedar" />);
    const save = [...container.querySelectorAll("button")].find((b) => b.textContent?.startsWith("Save")) as HTMLButtonElement;
    await waitFor(() => expect(save.disabled).toBe(false));
    fireEvent.click(save);
    await waitFor(() => expect(replace).toHaveBeenCalledTimes(1));
    expect(calls.filter((c) => c.method === "PATCH")).toHaveLength(0);
  });
});
