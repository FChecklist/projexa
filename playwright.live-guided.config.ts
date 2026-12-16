import { defineConfig, devices } from "@playwright/test";

// Fail closed: the guided specs write to a live backend. There is no default base URL; the caller must name it.
function requireBaseUrl(): string {
  const u = process.env.AUDIT37_BASE_URL;
  if (!u) throw new Error("Set AUDIT37_BASE_URL explicitly. The guided specs write to a live backend and have no default.");
  return u;
}
// Live run of every guided spec (g1-g3 and g4 sign-in/session) against the deployed site. Audit use only.
export default defineConfig({
  testDir: "./e2e",
  testMatch: [/auth\.setup\.ts/, /guided-g[23]-.*\.spec\.ts/],
  fullyParallel: false, retries: 0, workers: 1, reporter: [["list"]], timeout: 420_000, expect: { timeout: 30_000 },
  // Relative to the repo (no machine-specific path). Results land in test-results/px-guided-results.
  outputDir: "test-results/px-guided-results",
  use: { baseURL: requireBaseUrl(), trace: "retain-on-failure", screenshot: "only-on-failure", navigationTimeout: 90_000, actionTimeout: 30_000, serviceWorkers: "allow" },
  projects: [{ name: "setup", testMatch: /auth\.setup\.ts/ }, { name: "live-guided", use: { ...devices["Desktop Chrome"] } }],
});
