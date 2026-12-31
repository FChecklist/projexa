# Testing history: projexa (P08 Projexa)

Last updated 17 Dec 2026.

## 1. Scope and sources

- **Product.** P08 Projexa. Repo `FChecklist/projexa`, default branch `main`. The compliance-tracker repo (CMPL) is in the same P08 group but has its own testing history; its rows are cited here only where the registry names Projexa.
- **Window.** 18 Oct 2026 to 17 Dec 2026. GitHub run dates are UTC dates.
- **Master note.** https://github.com/FChecklist/ops-register/blob/docs/testing-60-days-2026-12-17/portfolio/TESTING-COMMON-2026-12-17.md (section 9 covers this product; the branch is on `FChecklist/ops-register` pull request 286, not merged).
- **Registry.** Rows 45, 46, 52, 67, 68, 91 and 102 in `tests.csv` (ops-register) name Projexa. Row 53 is a compliance-tracker row and is not repeated here. "Row N" means line N of that file.
- **CI source.** Per-repo GitHub Actions snapshot taken 17 Dec 2026 (`gh run list`). Counts are runs, not test cases. See section 9 on the fetch limit.
- **Repo's own test commands.** Section 6 (from `CLAUDE.md`, `package.json` and `.github/workflows/ci.yml`).

## 2. Dated test and check runs

Layer names follow the master note.

| Date | Layer | What | Count or result | Commit | Source |
|---|---|---|---|---|---|
| 2026-12-11 | ci and independent audit | CI on bd654f66 (9 jobs: Lint, Migration guard, Offline e2e, Secret Scanning, Wire conformance, Browser bundle scan, Type check, Test, Build) | All green. One Browser bundle scan flake on the merge 1888198d, rerun green | bd654f66 | row 45 |
| 2026-12-11 | independent audit | Audits S1 and S2 | PASS on bd654f66 | bd654f66 | row 45 |
| 2026-12-11 | integration (parity) | Projexa-API edge candidate (row names compliance-tracker) | 3996 pass, 0 fail. Audit Q2 PASS; audit Q5 FAIL (v1 route gap), accepted and listed | eaa47b8e4 | row 46 (SHA not in this repo's history; see section 9) |
| 2026-12-12 | unit (partner laptop) | `projexa-r48-r62`, work-progress photos and currency fallback, bun test, 2 files | 8 tests: 6 pass, 2 FAIL (photos route, R-48). Recorded as environmental; CI is the authority | f6a35976 | row 52 (log not opened) |
| 2026-12-12 | deployment record (not a test) | Main redeploy after PR 517 | READY. Rollback target recorded in the registry | 62d803c6 | row 67 |
| 2026-12-12 | unit (CI) | Full suite, job Test, includes R-48 photos route (5 POST tests) | 8018 pass, 0 fail | 532f31c9 | row 68; run 48940953310 |
| 2026-12-12 | unit (CI) | Full suite, includes R-62 currency fallback | Included in 8018 pass | 532f31c9 | row 91; run 48940953310 |
| 2026-12-16 | unit and CI | PR 492 audit A final-2 | 193 unit PASS per old session report. CI at last check: Lint, Type Check, Migration guard, Test, Browser Bundle scan SUCCESS. Offline e2e and conformance not confirmed | c0357064053 | row 102. Report file not found in registry: unverified |
| 2026-12-17 | ci (Offline e2e job) | Commit 2ebb12215, PR 523 | FAIL at step "Static files on a separate static host". The other 8 jobs in the run passed | 2ebb12215 | run 50006794722 (08:06 UTC); registry row 144 |
| 2026-12-17 | ci | `main` at aa479f8e1 (R-96) | success, including all jobs listed in the master note | aa479f8e1 | run 50018457842 (09:15 UTC) |

## 3. CI run counts per workflow in window

Source: `gh run list` snapshot of 17 Dec 2026 (repo data file). 1000 runs were fetched; 309 fall in the window (see section 9).

| Workflow | In window | Success | Failure | Cancelled or skipped | Oldest to newest (UTC) |
|---|---|---|---|---|---|
| CI | 241 | 110 | 72 | 59 | 2026-10-19 to 2026-12-17 |
| Claude Nightly Maintenance | 59 | 0 | 59 | 0 | 2026-10-18 to 2026-12-17 |
| Claude Code | 9 | 0 | 0 | 9 | 2026-11-07 to 2026-12-11 |

"Claude Nightly Maintenance" and "Claude Code" are workflows in the repo (`claude-nightly-maintenance.yml`, `claude.yml`). They are not test suites.

## 4. Latest run per workflow

| Workflow | Date and time (UTC) | SHA | Branch | Result | Run |
|---|---|---|---|---|---|
| CI | 2026-12-17 09:15 | aa479f8e1ff5298d3df5ded620d3f9629bc236cf | main | success | https://github.com/FChecklist/projexa/actions/runs/50018457842 |
| Claude Nightly Maintenance | 2026-12-17 01:31 | 01f043af259c1b43fe6ddb1b5044e09027de46ba | main | failure | https://github.com/FChecklist/projexa/actions/runs/49951306144 |
| Claude Code | 2026-12-11 04:19 | 5976fa0bf80f883bccf9f15d3daa0142cc459318 | main | skipped | https://github.com/FChecklist/projexa/actions/runs/48712411611 |

## 5. Known failures and flaky results

- **Owner-named, open.** Offline e2e (local-first), run 50006794722, commit 2ebb12215 ("test(PRJX): R-98 revision sends the BOQ's current lines (#523)"), 17 Dec 2026 08:06 UTC. Failed at step "Static files on a separate static host (AUDIT-100 B60, NEXT_PUBLIC_PX_STATIC_BASE on, a second production build)". Main passed the same job later (aa479f8e1, 09:15 UTC). Cause: unverified (the job log was not read).
- **Red CI runs.** 72 of 241 CI runs failed in window. Only the owner-named run is itemised in the master note; the others are unverified.
- **Not a test suite.** "Claude Nightly Maintenance" failed 59 of 59 runs in window (latest 17 Dec 2026 01:31 UTC, SHA 01f043af2). Listed in master note section 15 as recurring red. Cause not recorded here.
- **Flaky, one-off.** Browser bundle scan failed once on merge 1888198d, then passed on rerun (row 45).
- **Conflicting result, photos route.** Row 52 (partner laptop, 2 of 8 FAIL on f6a35976) against row 68 (CI, 8018 pass on 532f31c9). The registry treats CI as the authority; the partner-laptop log was not opened.

## 6. How to run each suite

Commands are listed from `CLAUDE.md` (the README points to it), `package.json` and `.github/workflows/ci.yml`. They were not run for this document. The `db:*` scripts change a database and are not listed as test commands.

| Suite | Command | Where it is defined |
|---|---|---|
| Install | `bun install` (CI: `bun install --frozen-lockfile`) | `CLAUDE.md`, CI |
| Lint | `bun run lint` (`eslint .`) | `package.json`, CI job "Lint" |
| Type check | `bunx tsc --noEmit` | CI job "Type Check" |
| Migration guard | `bun scripts/check-migration-guard.mjs --self-test`, then `bun scripts/check-migration-guard.mjs drizzle` | CI job "Migration guard (additive-only)" |
| Unit (full suite) | `bun test --isolate` | `CLAUDE.md`, CI job "Test" |
| Vercel lockdown test | `bun test src/lib/vercel-lockdown.test.ts` | `CLAUDE.md` |
| Build | `bun run build` | `package.json`, CI job "Build" |
| Browser bundle service-role scan | after `bun run build`: `bash scripts/verify/bundle-service-role-scan.sh`; scanner self-test: `bash scripts/verify/bundle-service-role-scan.selftest.sh` | CI job "Browser Bundle Service-Role Scan" |
| Wire conformance (non-required) | `bun test --isolate src/lib/local-first/conformance/wire.integration.test.ts` (needs the compliance-tracker backend checkout set up in CI) | CI job "Local-first wire conformance" |
| Parity (non-required) | `bun test --isolate src/lib/local-first/conformance/parity.test.ts` | CI job "Local-first wire conformance" |
| Perf budget | after build and app start on port 3100: `bun scripts/perf-harness.mjs` (budgets in `perf/budgets.json`) | CI job "Perf budget" |
| Offline and server-down e2e | `bunx playwright install --with-deps chromium`, then `bunx playwright test -c playwright.local-first.config.ts` | CI job "Offline e2e (local-first)" |
| Static-host e2e | `bunx playwright test -c playwright.static-host.config.ts` | same job |
| Laptop-to-laptop e2e (WebRTC) | `bunx playwright test -c playwright.peer.config.ts` | same job |
| WebKit and phone-profile e2e | `bunx playwright install --with-deps webkit`, then `bunx playwright test -c playwright.webkit-phone.config.ts` (emulation, not real devices) | same job |
| Browser extension e2e | `bunx playwright test -c playwright.extension.config.ts` | same job |
| Dev server (not a test) | `bun run dev` (port 3100) | `package.json`, `CLAUDE.md` |

The "Offline e2e (local-first)" job runs only when the repo variable `LOCAL_FIRST_E2E_ENABLED` is `true` (`ci.yml`).

## 7. Gaps and owner test steps still open

- **Vercel project paused (A6, open).** Unpause the Projexa Vercel project. No live smoke of the released build is recorded (master note sections 9 and 19).
- **Real compliance database (D5, not done).** Projexa with the real compliance database is not tested (master note sections 9 and 20).
- **Recall-order item R-C16 (D2, open).** Master note section 9.
- **Real devices.** The WebKit and phone-profile tests use emulation. No real-device record exists.
- **Performance.** The "Perf budget" CI job exists; its results are not recorded in the registry: unverified (master note section 20 says no budget or p95 measurement exists in the registry).
- **Security.** CI runs secret scanning and a browser bundle service-role scan. No SAST, DAST or pen-test record in the registry (master note section 20).
- **PR 492 test report.** The report file cited in row 102 was not found in the registry.

## 8. Source problems and unverified values

- **Projexa-API parity SHA.** Row 46 gives commit eaa47b8e4 for "projexa-api edge (compliance-tracker)". That SHA is not in this repo's history (`git cat-file` on the clone). The row is kept as recorded; its source is a side-session notes folder that was not opened.
- **Partner-laptop log.** Row 52 cites a partner-laptop log file; not opened.
- **Row 102.** PASS "per old session report"; the report was not found; the count is unverified.
- **Row 67.** A deployment record, not a test. Kept here because the registry lists it under Projexa.
- **Row 68 and row 91.** Both cite the same full-suite run (48940953310) for different tests; kept as recorded.

## 9. Snapshot limits

- The repo data snapshot fetched 1000 runs (the fetch limit). Runs older than the oldest fetched run are not counted, so in-window counts may be low. The oldest in-window runs are 18 and 19 Oct 2026, close to the window start; whether any in-window run was cut off is unverified.

## 10. Master note

https://github.com/FChecklist/ops-register/blob/docs/testing-60-days-2026-12-17/portfolio/TESTING-COMMON-2026-12-17.md
