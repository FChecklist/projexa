# Known issues (PROJEXA, as of 12 Dec 2026)

| # | Issue | Evidence | Owner or builder | Status |
|---|---|---|---|---|
| K1 | Edge function projexa-api is still v24: no PM gate or value checks on the schedule PATCH | PR 507 release note; ops-register VERSIONS.csv | Owner (redeploy with the release) | Open |
| K2 | Local-first outbox update_task skips the web PM gate | 0.3.0 CHANGELOG open gaps | Builder + owner (role mapping) | Open |
| K3 | compliance-tracker v1 schedule route lets a member change completionPercentage | edge candidate audit Q5 FAIL (eaa47b8e4) | Builder (backend, owner review) | Open |
| K4 | Backend executor role mapping (rank 3 = manager) is not verified | 0.3.0 CHANGELOG open gaps | Owner to confirm before any backend deploy | Open |
| K5 | Six Sumeet rows cite files that are not on main: R-48 WorkProgressClient.tsx, R-62 DashboardHomeView.tsx and currency.ts, R-63 org-provisioning-service.ts, R-A4 tenant-scoped.ts, R-C03 projexa documents/route.ts. R-A6 cites `package.js` (typo). | docs/product/REQUIREMENTS.md; projects/P08/CURRENT_STATUS.md | Builder | Open |
| K6 | Cited tests for K5 rows were run on 12 Dec 2026 (partner laptop, GRANT): 2 fail in work-progress/photos/route.test.ts (R-48), 1 fails in firm-client-portal-service.test.ts (R-63); the others pass. | docs/quality/TEST_CASES.md | Builder | Open |
| K12 | R-48 photos closure: a 400 request still uploads to Storage once (test expects 0), and a missing veridianEntryId test fails. R-48 must not stay DONE. | TEST_CASES T-032 | Builder | Open |
| K13 | R-63 root cause: an org with zero erp_currencies rows returns baseCurrencyCode null in the test expectation, which fails. | TEST_CASES T-039 | Builder | Open |
| K7 | Partial Sumeet rows: R-40, R-50, R-93, R-94, R-95, R-96, R-97, R-98, R-99, R-100, R-B2, R-C16 | docs/product/REQUIREMENTS.md | Builder, one branch each | Open |
| K8 | Not implemented: EXC-ITEM-29..31 (META) | DB rows, no code | Owner decision on meaning | Blocked |
| K9 | Owner-only Sumeet rows R-A1, R-A2, R-A3, R-A5, R-A7 | BLOCKERS | Owner | Owner-only |
| K10 | Live database app_versions table is missing in the Projexa database | ops-register BLOCKERS 3 | Owner (table creation is a live write) | Owner-only |
| K11 | CI test job failing on PR 509 (earlier keyboard test timeout) | projects/P08/CURRENT_STATUS.md | Builder | Open, state UNKNOWN |
| K14 | SCH1: on the new-task form, a due date before the start date shows the inline sentence, and Save does nothing (the title stays; nothing is saved). The submit-time check at ScheduleTaskCreateClient.tsx (checked submit block) is present and asserted in CI by src/lib/pr492-audit-fixes.test.ts. The e2e spec is quarantined as test.fixme in e2e/guided-g3-moms-schedule.spec.ts (SCH1). | docs/GUIDED_ERRORS_LIVE_RESULTS.md (SCH1, 13 Dec 2026); PR 492 | Builder (product fix, then remove the test.fixme) | Open |
| K15 | B60 static-host test (e2e/lf-static-host.spec.ts:124, waits 240 s for workspace-prepare) fails in the Offline e2e (local-first) job. The CI build uses placeholder Supabase (ci.yml:90-91), so the server membership lookup on a write fails and middleware answers 503 ("memberships lookup failed on a write -- refusing rather than guessing", src/middleware.ts:212-217). e2e/support/lf-lifecycle-stub.ts does not answer that lookup, and a server-side call cannot be stubbed by a browser route. The job stops at its first failing step (ci.yml:283), so the peer, WebKit and extension steps never run on a failing run. Runs failing this step: 48962948407, 48950523846, 48933028038, 48702305753, 46715281064 (main); 49347862135 (PR 492 head 6569b1d7, rerun pending at write time). Offline e2e is not a required check. | PR 492 audit B3; CI job Offline e2e (local-first) | Builder (stub or spec fix) | Open |
