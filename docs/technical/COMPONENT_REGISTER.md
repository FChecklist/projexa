# Component register: PROJEXA (PRJX / P08), version 0.3.0

**Standard:** governance/UNIVERSAL_SOFTWARE_BLUEPRINT.md (registry, sections 3 and 4). Template: templates/COMPONENT_REGISTER_TEMPLATE.md.
**Scope:** Sumeet's 111 requirements only (owner rule). Components outside the 111 are marked OUT OF SCOPE.
**Date of last check:** 12 Dec 2026
**Rules:** 24 rows, C01 to C24. `UNKNOWN` = not known. `ACCESS REQUIRED` = needs access nobody has. `NOT APPLICABLE` = component does not exist for this product.
Status words: NOT STARTED, IN PROGRESS, IMPLEMENTED - NOT VERIFIED, VERIFIED COMPLETE, BLOCKED, FAILED, NOT APPLICABLE.

This first version fills the columns that are known from the repo. Fields with no source yet (inputs, outputs, business rule IDs, processing logic links, API names per component, test case IDs) are `UNKNOWN` and are listed as next actions in the registry.

| ID | Component | Layer | Status | Real paths (repo) | Evidence |
|---|---|---|---|---|---|
| C01 | Product constitution and scope | 1 | IMPLEMENTED - NOT VERIFIED | `docs/SESSION_HANDOVER.md`, `docs/TASK_TRACKER.md`, registry `projects/P08/PROJECT_PROFILE.md` | Registry P08 profile |
| C02 | Requirements | 1 | IMPLEMENTED - NOT VERIFIED | DB table `platform.sumeet_requirements` (111 rows); matrix `docs/quality/REQUIREMENT_TRACEABILITY_MATRIX.md` | Matrix PR 518 |
| C03 | User roles and permissions | 1 | BLOCKED | `UNKNOWN` role mapping for outbox "manager and above" (owner decision, registry BLOCKERS 2) | Registry BLOCKERS 2 |
| C04 | Business rules | 1 | IMPLEMENTED - NOT VERIFIED | `docs/business-rules/PROJEXA-RULES.md` | File exists |
| C05 | Data model and data dictionary | 2 | IMPLEMENTED - NOT VERIFIED | `src/lib/db/schema.ts`, `drizzle/` (29 files) | File exists; data dictionary not yet written |
| C06 | Database operations | 2 | IMPLEMENTED - NOT VERIFIED | `drizzle/`, `drizzle.config.ts`; deploy notes in `VERCEL_DEPLOY_OWNER_GUIDE.md` | Files exist |
| C07 | Data retention and privacy | 2 | OUT OF SCOPE | none (registry BLOCKERS OOS list, P27/P28) | Owner decision |
| C08 | Reference and master data | 2 | UNKNOWN | UNKNOWN | Not yet surveyed |
| C09 | Processing logic | 3 | NOT STARTED | UNKNOWN (LOGIC_DOCS not yet written) | none |
| C10 | Business logic and calculations | 3 | NOT STARTED | UNKNOWN (LOGIC_DOCS not yet written) | none |
| C11 | Conditional scenarios | 3 | NOT STARTED | UNKNOWN | none |
| C12 | Workflow specifications | 3 | IMPLEMENTED - NOT VERIFIED | `e2e/` (journey specs); `docs/quality/TEST_CASES.md` | Test cases file |
| C13 | Screens | 4 | IMPLEMENTED - NOT VERIFIED | `src/components/ScopeClient.tsx`, `src/components/ScopeObjectClient.tsx`, `src/components/BoqDualViewGrid.tsx`, `src/components/ChangeOrdersClient.tsx`, `src/components/BillingMilestonesClient.tsx`, `src/components/Project360Client.tsx`, `src/components/MilestonesClient.tsx`, `src/components/DashboardHomeView.tsx`, `src/components/AttendanceSheetClient.tsx`; full list in SCREEN_REGISTER | File exists |
| C14 | Inputs and outputs | 4 | UNKNOWN | UNKNOWN | Not yet surveyed |
| C15 | API endpoints and integrations | 4 | IMPLEMENTED - NOT VERIFIED | `src/app/api/` (51 route files, e.g. `src/app/api/work-progress/photos/route.ts`); the `v1/projexa` API is in the compliance-tracker repo, not this repo | 51 routes counted |
| C16 | Notifications and messages | 4 | UNKNOWN | UNKNOWN (email inbound `src/app/api/email/inbound/route.ts` exists; not yet mapped to the 111) | none |
| C17 | Component register (this list) | 5 | IMPLEMENTED - NOT VERIFIED | `docs/technical/COMPONENT_REGISTER.md` | This file |
| C18 | Component wiring map | 5 | NOT STARTED | `docs/technical/COMPONENT_WIRING_MAP.md` (next) | none |
| C19 | File path register | 5 | NOT STARTED | `docs/technical/FILE_PATH_REGISTER.md` (next) | none |
| C20 | Tests and test runs | 5 | IMPLEMENTED - NOT VERIFIED | `docs/quality/TEST_CASES.md`; CI runs listed in registry `tests.csv` | R-48 verified run 48940953310 |
| C21 | Requirement traceability | 6 | IMPLEMENTED - NOT VERIFIED | `docs/quality/REQUIREMENT_TRACEABILITY_MATRIX.md` | PR 518 |
| C22 | Audit record and logs | 6 | UNKNOWN | `audit100/` not present in this repo; registry `audits.csv` | Not located |
| C23 | Release, version and rollback | 6 | IMPLEMENTED - NOT VERIFIED | `CHANGELOG.md`, `package.json` (0.3.0); rollback ids in registry `projects/P08/CURRENT_STATUS.md` | 0.3.0 rollback dpl_H6dUxNyY21QMiBXiHiQALDASLAR8 |
| C24 | Change impact and decisions | 6 | IMPLEMENTED - NOT VERIFIED | `docs/KNOWN_ISSUES.md`; registry `projects/P08/BLOCKERS.md`, `operations/DECISION_REGISTER.md` | Files exist |
