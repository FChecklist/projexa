# Screen register: PROJEXA (P08), version 0.3.0

**Standard:** governance/UNIVERSAL_SOFTWARE_BLUEPRINT.md. Template: templates/SCREEN_REGISTER_TEMPLATE.md.
**Scope:** screens that carry the 111 requirements. Other screens are listed as OUT OF SCOPE.
**Date of last check:** 12 Dec 2026. Paths are real paths in this repo (`src/`). Route paths are Next.js app routes.

| Screen ID | Screen (route) | Page file | Main component file(s) | Requirements | Status |
|---|---|---|---|---|---|
| S-01 | BOQ (scope) detail | `src/app/(app)/scope/[id]/page.tsx` | `src/components/ScopeObjectClient.tsx`, `src/components/ScopeClient.tsx`, `src/components/BoqDualViewGrid.tsx` | R-01 to R-04, R-11 to R-14, R-20 to R-24, R-30 to R-32, R-50, R-60, R-93 | IMPLEMENTED - NOT VERIFIED |
| S-02 | Scope revise | `UNKNOWN` (`src/components/ScopeReviseClient.tsx` exists; route not located) | `src/components/ScopeReviseClient.tsx` | R-98 | IMPLEMENTED - NOT VERIFIED |
| S-03 | Change orders list | `src/app/(app)/change-orders/page.tsx` | `src/components/ChangeOrdersClient.tsx` | R-97 | IMPLEMENTED - NOT VERIFIED |
| S-04 | Change order detail | `src/app/(app)/change-orders/[id]/page.tsx` | `src/components/ChangeOrderObjectClient.tsx` | R-97 | IMPLEMENTED - NOT VERIFIED |
| S-05 | Change order create | `src/app/(app)/change-orders/new/page.tsx` | `src/components/ChangeOrderCreateClient.tsx` | R-97 | IMPLEMENTED - NOT VERIFIED |
| S-06 | Billing milestones | `src/app/(app)/billing-milestones/page.tsx` | `src/components/BillingMilestonesClient.tsx` | R-95 | PARTIAL (see matrix) |
| S-07 | Project 360 analysis | `src/app/(app)/analysis/project-360/page.tsx` | `src/components/Project360Client.tsx` | R-99, R-100 | PARTIAL (see matrix) |
| S-08 | Milestones | `UNKNOWN` (`src/components/MilestonesClient.tsx` exists; route not located) | `src/components/MilestonesClient.tsx` | R-94 | PARTIAL (see matrix) |
| S-09 | Dashboard (project) | `src/app/(app)/dashboard/project/page.tsx` | `src/components/DashboardHomeView.tsx` | R-51, R-62 | IMPLEMENTED - NOT VERIFIED |
| S-10 | Dashboard (overview) | `src/app/(app)/dashboard/overview/page.tsx` | `src/components/DashboardHomeView.tsx` | R-51, R-62 | IMPLEMENTED - NOT VERIFIED |
| S-11 | Dashboard (hierarchy) | `src/app/(app)/dashboard/hierarchy/page.tsx` | `src/components/DashboardHierarchyClient.tsx` | R-51 | IMPLEMENTED - NOT VERIFIED |
| S-12 | Attendance sheet | `UNKNOWN` (route not located) | `src/components/AttendanceSheetClient.tsx` | R-C07 | IMPLEMENTED - NOT VERIFIED |
| S-13 | Documents | `src/app/(app)/documents/page.tsx` | `UNKNOWN` (component not located) | R-C03 | IMPLEMENTED - NOT VERIFIED |
| S-14 | Drawings | `src/app/(app)/drawings/page.tsx` | `UNKNOWN` (component not located) | R-C02 | IMPLEMENTED - NOT VERIFIED |
| S-15 | Exceptions analysis | `src/app/(app)/analysis/exceptions/page.tsx` | `UNKNOWN` | EXC-ITEM-01 to EXC-ITEM-28 | IMPLEMENTED - NOT VERIFIED |

**Not in this table (OUT OF SCOPE of the 111):** accounting, customers, employees, expenses, FF&E, floor plans, design studio timesheets (R-C12 dropped), copilot, connect/authorize.
