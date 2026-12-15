// The only `test` the guided specs may import. It puts the write guard on every WRITE path the spec can reach:
//  - API writes through page.request (post, put, patch, delete): wrapped, the guard runs first.
//  - UI writes: every non-GET /api/ request the browser makes, in every context the spec opens (including contexts
//    made with browser.newContext), is paused until the guard has passed.
// The guard runs LAZILY, on the first write, because a spec may sign in during its own body (there is no write before that).
// The guard runs at most once per test. A refusal aborts the write and fails the test closed.
import { test as base, expect, type BrowserContext } from "@playwright/test";
import { guardWrite } from "./write-guard";

const WRITE_METHODS = new Set(["post", "put", "patch", "delete"]);
type Ensure = () => Promise<void>;

function makeEnsure(request: Parameters<typeof guardWrite>[0], baseUrl: string | undefined): Ensure {
  let guard: Promise<void> | null = null;
  return () => {
    if (!guard) guard = guardWrite(request, baseUrl);
    return guard;
  };
}

async function guardContext(context: BrowserContext, ensure: Ensure): Promise<void> {
  await context.route("**/api/**", async (route) => {
    if (route.request().method() === "GET") return route.fallback();
    try {
      await ensure();
    } catch {
      return route.abort("blockedbyclient");
    }
    return route.fallback();
  });
}

// The browser is shared by every test in a worker, so newContext is patched ONCE per browser (round 3). Each test sets the
// guard for ITS OWN run in currentEnsure and clears it after the test. The patched method reads currentEnsure at call time,
// so wrappers never nest and a refusal memoised by an earlier test cannot reach a later test.
let currentEnsure: Ensure | null = null;
const patchedBrowsers = new WeakSet<object>();

function installNewContextGuard(browser: { newContext: (...args: never[]) => Promise<BrowserContext> }): void {
  if (patchedBrowsers.has(browser)) return;
  patchedBrowsers.add(browser);
  const realNewContext = browser.newContext.bind(browser);
  browser.newContext = (async (...args: never[]) => {
    const c = await realNewContext(...args);
    if (currentEnsure) await guardContext(c, currentEnsure);
    return c;
  }) as typeof browser.newContext;
}

export const test = base.extend<{ guardedEnsure: Ensure }>({
  // auto: runs for every test before its body, so no spec can skip it
  guardedEnsure: [async ({ page }, runFixture, testInfo) => {
    const baseUrl = testInfo.project.use.baseURL as string | undefined;
    const realRequest = page.request;
    const ensure = makeEnsure(realRequest, baseUrl);

    // API writes through page.request
    const guardedRequest = new Proxy(realRequest, {
      get(target, prop) {
        const v = Reflect.get(target, prop, target) as unknown;
        if (typeof v !== "function") return v;
        if (typeof prop === "string" && WRITE_METHODS.has(prop)) {
          return async (...args: unknown[]) => {
            await ensure();
            return (v as (...a: unknown[]) => unknown).apply(target, args);
          };
        }
        return (v as (...a: unknown[]) => unknown).bind(target);
      },
    });
    Object.defineProperty(page, "request", { value: guardedRequest, configurable: true });

    // UI writes in the default context
    await guardContext(page.context(), ensure);

    // contexts a spec opens itself (browser.newContext) get the same guard, for the length of this test only
    const browser = page.context().browser();
    if (browser) installNewContextGuard(browser as never);
    currentEnsure = ensure;
    try {
      await runFixture(ensure);
    } finally {
      currentEnsure = null;
    }
  }, { auto: true }],
});

export { expect };
