# Known issues (PROJEXA, as of 12 Dec 2026)

| # | Issue | Evidence | Owner or builder | Status |
|---|---|---|---|---|
| K1 | Edge function projexa-api is still v24: no PM gate or value checks on the schedule PATCH | PR 507 release note; ops-register VERSIONS.csv | Owner (redeploy with the release) | Open |
| K2 | Local-first outbox update_task skips the web PM gate | 0.3.0 CHANGELOG open gaps | Builder + owner (role mapping) | Open |
| K3 | compliance-tracker v1 schedule route lets a member change completionPercentage | edge candidate audit Q5 FAIL (eaa47b8e4) | Builder (backend, owner review) | Open |
| K4 | Backend executor role mapping (rank 3 = manager) is not verified | 0.3.0 CHANGELOG open gaps | Owner to confirm before any backend deploy | Open |
| K5 | Six Sumeet rows cite files that are not on main: R-48 WorkProgressClient.tsx, R-62 DashboardHomeView.tsx and currency.ts, R-63 org-provisioning-service.ts, R-A4 tenant-scoped.ts, R-C03 projexa documents/route.ts. R-A6 cites `package.js` (typo). | docs/product/REQUIREMENTS.md; projects/P08/CURRENT_STATUS.md | Builder | Open |
| K6 | Cited tests for K5 rows have not been run in this pass | docs/quality/TEST_CASES.md (NOT RUN) | Builder (needs a machine GRANT) | Open |
| K7 | Partial Sumeet rows: R-40, R-50, R-93, R-94, R-95, R-96, R-97, R-98, R-99, R-100, R-B2, R-C16 | docs/product/REQUIREMENTS.md | Builder, one branch each | Open |
| K8 | Not implemented: EXC-ITEM-29..31 (META) | DB rows, no code | Owner decision on meaning | Blocked |
| K9 | Owner-only Sumeet rows R-A1, R-A2, R-A3, R-A5, R-A7 | BLOCKERS | Owner | Owner-only |
| K10 | Live database app_versions table is missing in the Projexa database | ops-register BLOCKERS 3 | Owner (table creation is a live write) | Owner-only |
| K11 | CI test job failing on PR 509 (earlier keyboard test timeout) | projects/P08/CURRENT_STATUS.md | Builder | Open, state UNKNOWN |
