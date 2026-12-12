# File path register: PROJEXA (P08), version 0.3.0

**Standard:** governance/UNIVERSAL_SOFTWARE_BLUEPRINT.md. Template: templates/FILE_PATH_REGISTER_TEMPLATE.md.
**Date of last check:** 12 Dec 2026. Paths are real paths in this repo. Compliance-tracker paths are listed separately because they are in another repo.

## Core files for the 111 requirements (projexa repo)

| Path | Purpose | Requirement ids | Component |
|---|---|---|---|
| `src/components/ScopeClient.tsx` | BOQ create and list, running totals, filter and export | R-01, R-02, R-03, R-04, R-11, R-14, R-15, R-60, R-96 | C13 |
| `src/components/ScopeObjectClient.tsx` | BOQ detail | R-15, R-30 to R-32 | C13 |
| `src/components/BoqDualViewGrid.tsx` | Contract and project value, two pairs | R-50, R-93 | C13 |
| `src/components/ChangeOrdersClient.tsx` | Change orders list | R-97 | C13 |
| `src/components/ScopeReviseClient.tsx` | Scope revision | R-98 | C13 |
| `src/components/BillingMilestonesClient.tsx` | Billing milestones | R-95 | C13 |
| `src/components/Project360Client.tsx` | Combined analysis and P&L view | R-99, R-100 | C13 |
| `src/components/MilestonesClient.tsx` | Milestones | R-94 | C13 |
| `src/components/DashboardHomeView.tsx` | Dashboard | R-51, R-62 | C13 |
| `src/components/AttendanceSheetClient.tsx` | Attendance sheet | R-C07 | C13 |
| `src/app/api/work-progress/photos/route.ts` | Daily progress photos | R-48 | C15 |
| `src/app/api/work-progress/photos/route.test.ts` | Test for R-48 | R-48 | C20 |
| `src/app/api/dashboard/project/[projectId]/route.ts` | Project dashboard API | R-51, R-62 | C15 |
| `src/app/api/scope/cost-visibility/route.ts` | Cost visibility API | R-50 | C15 |
| `src/lib/local-first/outbox-shared.ts` | Local-first outbox (shared) | Not a 111 row; see KNOWN_ISSUES | C15 |
| `src/lib/db/schema.ts` | Data model | C05 | C05 |
| `drizzle/` | Migrations (29 files) | C06 | C06 |
| `docs/business-rules/PROJEXA-RULES.md` | Business rules | C04 | C04 |
| `docs/quality/TEST_CASES.md` | Test cases and results | C20 | C20 |
| `docs/quality/REQUIREMENT_TRACEABILITY_MATRIX.md` | Matrix for the 111 rows | C21 | C21 |
| `CHANGELOG.md`, `package.json` | Version 0.3.0 | C23 | C23 |
| `e2e/` | Browser journey specs | C12, C20 | C12 |

## Files in the compliance-tracker repo (other repo, listed for the wiring)

Compliance-tracker files (`ct:`) back the 111 rows marked `ct:` in the matrix, for example `src/lib/services/construction-boq-service.ts`, `src/lib/services/construction-reports-service.ts` and `src/app/api/v1/construction/` routes. Their paths are in `docs/quality/REQUIREMENT_TRACEABILITY_MATRIX.md`, and the compliance-tracker repo owns those files. `UNKNOWN`: a full list of compliance-tracker paths for this product is not yet built.

## Files that are referenced but missing on main

Six rows cite files that are not on main: R-48 (test now exists), R-62 (exists), R-63, R-A4, R-A6, R-C03. See the matrix.
