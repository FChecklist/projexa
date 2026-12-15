// The only `test` the guided specs may import. What it guards, and what it does NOT (round 4 correction):
//  GUARDED, during each test:
//   - page.request on the test's own `page` fixture: POST, PUT, PATCH and DELETE go through the guard first.
//   - UI writes: every non-GET /api/ request made in the test's own page context, and in any context the test opens with
//     browser.newContext WHILE the test runs (the browser is shared per worker; the wrapper is installed once and reads the
//     current test's guard, and it is cleared after each test).
//  NOT GUARDED by this file (each needs its own check or is an open gap):
//   - contexts and pages made in beforeAll (for example the G1 laptop: its guard is the explicit call in that spec).
//   - page.request of any page object other than the test's `page` fixture (for example a second person's page in a spec,
//     such as the PM page at guided-g1-boq-object.spec.ts:270). Writes that go through a helper are covered only if the helper
//     calls guardWrite (makeAuditBoq does; guided.ts and guided-g3.ts helpers do).
//   - the outbox and sync function (a different host, not /api/**; see the sync check in write-guard.ts, K17).
//   - server actions and any write path outside /api/**.
// The guard runs LAZILY, on the first write, because a spec may sign in during its own body. It runs at most once per test.
// A refusal aborts the write and fails the test closed.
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
