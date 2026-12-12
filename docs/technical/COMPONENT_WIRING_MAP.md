# Component wiring map: PROJEXA (P08), version 0.3.0

**Standard:** governance/UNIVERSAL_SOFTWARE_BLUEPRINT.md. Template: templates/WIRING_MAP_TEMPLATE.md.
**Date of last check:** 12 Dec 2026.
**Rule:** every link below was checked by reading the file. A link that was not checked is `UNKNOWN`.

## Wiring of the BOQ and progress screens to the API

| From (screen or component) | To (API route file) | To (table) | Checked | Notes |
|---|---|---|---|---|
| `src/components/ScopeClient.tsx` | `UNKNOWN` (exact fetch URLs not yet listed) | `UNKNOWN` | No | Screen file exists |
| `src/components/BoqDualViewGrid.tsx` | `src/app/api/scope/cost-visibility/route.ts` | `UNKNOWN` | No | Cost-visibility gate for the customer view (R-50) |
| `src/components/DashboardHomeView.tsx` | `src/app/api/dashboard/project/[projectId]/route.ts` | `UNKNOWN` | No | Project dashboard data (R-51, R-62) |
| Work progress photos (client) | `src/app/api/work-progress/photos/route.ts` | Storage bucket `work-progress-photos`; table `work_progress_photos` | Yes (route file read; tests run on CI, see TEST_CASES.md) | R-48 |
| `src/lib/local-first/outbox-shared.ts` | Outbox sync (see KNOWN_ISSUES) | `UNKNOWN` | No | Outbox does not check the PM gate (registry BLOCKERS 2) |

## Compliance-tracker side (other repo)

The 111 rows for `ct:` files are backed by the compliance-tracker repo. Its API route wiring (for example `/api/v1/projexa/...`) is not mapped in this repo. Mapping is an open item in the registry NEXT_ACTIONS.

## Gaps found while wiring (for the registry NEXT_ACTIONS)

- **Unconnected parts:** `ScopeReviseClient.tsx` and `MilestonesClient.tsx` have no route file located yet. Status: `UNKNOWN`.
- **Orphan or unused endpoints:** `UNKNOWN`. Not measured yet.
- **Missing tests:** R-63, R-A4, R-A6 and R-C03 have test files missing on projexa main (the test files live in compliance-tracker). See the traceability matrix.
