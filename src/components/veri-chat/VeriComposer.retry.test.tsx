/// <reference types="bun-types" />
// PR #507 audit A major 2 (R-82 / R-91): the composer was tested only as pure helpers. These tests mount the real
// VeriComposer and drive it through its real Send path (Enter key -> send() -> dispatchQuery -> fetch).
// Run with `bun test --isolate` (repo rule): the module mocks below must not leak into other test files.
import { GlobalRegistrator } from "@happy-dom/global-registrator";
if (typeof globalThis.document === "undefined") GlobalRegistrator.register();

import { afterEach, describe, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";

// The chat state the composer reads. Mutated per test.
const STATE = {
  tree: [] as unknown[],
  treeLoading: false,
  isThreadOpen: false,
  composerMode: "construction_intelligence",
};
const bumpRefresh = mock(() => {});

const RealVeriChat = await import("./veri-chat-context");
mock.module("./veri-chat-context", () => ({
  ...RealVeriChat,
  useVeriChat: () => ({
    tree: STATE.tree, treeLoading: STATE.treeLoading, composerMode: STATE.composerMode,
    setComposerMode: () => {}, activeQueryId: STATE.isThreadOpen ? "q1" : null, activeConversationId: null,
    closeThread: () => {}, bumpRefresh, discussMessages: [], appendDiscussMessage: () => {},
  }),
}));

const toastCalls: { kind: string; message: string; options?: { action?: { label: string; onClick: () => void } } }[] = [];
const RealSonner = await import("sonner");
mock.module("sonner", () => {
  const make = (kind: string) => (message: string, options?: unknown) => { toastCalls.push({ kind, message, options: options as never }); };
  return { ...RealSonner, toast: Object.assign(make("plain"), { error: make("error"), success: make("success") }) };
});

const RealNav = await import("next/navigation");
mock.module("next/navigation", () => ({
  ...RealNav,
  usePathname: () => "/projects",
}));

const { default: VeriComposer } = await import("./VeriComposer");

const LEAF = { key: "construction_intelligence", label: "Project dashboard", leaf: true, codeReference: "get_construction_project_dashboard", children: undefined };

function setLeafTree() {
  STATE.tree = [LEAF];
  STATE.treeLoading = false;
  STATE.isThreadOpen = false;
  STATE.composerMode = "construction_intelligence";
}

afterEach(() => {
  cleanup();
  toastCalls.length = 0;
  bumpRefresh.mockClear();
  globalThis.fetch = originalFetch;
});

const originalFetch = globalThis.fetch;

describe("VeriComposer: a failed write is never re-sent (R-91)", () => {
  test("a network failure on Send is shown once with no re-send action; the server is called once", async () => {
    setLeafTree();
    const fetchMock = mock(() => Promise.reject(new TypeError("Failed to fetch")));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const { container, getByText } = render(<VeriComposer />);
    expect(container.querySelector("textarea")).not.toBeNull();
    // Pick the query first: the Send button stays disabled until the chain is complete.
    fireEvent.click(getByText("Project dashboard"));
    await waitFor(() => {
      const buttons = [...container.querySelectorAll("button")];
      const send = buttons[buttons.length - 1]!;
      expect((send as HTMLButtonElement).disabled).toBe(false);
    });
    const buttons = [...container.querySelectorAll("button")];
    fireEvent.click(buttons[buttons.length - 1]!);

    await waitFor(() => expect(toastCalls.some((t) => t.kind === "error")).toBe(true));
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // R-91: there is no "Add to queue" or "Try again" action, so nothing can send the same write twice.
    const err = toastCalls.find((t) => t.kind === "error");
    expect(err?.options?.action).toBeUndefined();
    expect(err?.message).toContain("check Queries");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("VeriComposer: when the composer is shown (R-82)", () => {
  test("hidden while a thread is open", () => {
    setLeafTree();
    STATE.isThreadOpen = true;
    const { container } = render(<VeriComposer />);
    expect(container.querySelector("textarea")).toBeNull();
  });
  test("hidden when the tree has loaded and is empty", () => {
    setLeafTree();
    STATE.tree = [];
    STATE.treeLoading = false;
    const { container } = render(<VeriComposer />);
    expect(container.querySelector("textarea")).toBeNull();
  });
  test("shown while the tree is still loading, even with no nodes yet", () => {
    setLeafTree();
    STATE.tree = [];
    STATE.treeLoading = true;
    const { container } = render(<VeriComposer />);
    expect(container.querySelector("textarea")).not.toBeNull();
  });
});
