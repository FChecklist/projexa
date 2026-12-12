# PROJEXA business rules

Each rule is one plain sentence with its id, its requirement ids and its status. Status: Verified by record / Unverified / Partial. No rule is marked Proven.

## PROD-001 BOQ line amount equals quantity times rate

| Field | Value |
|---|---|
| Description | A BOQ line amount is quantity multiplied by rate. |
| Related requirements | R-02 |
| Approval status | Owner-set or source-stated (see requirement row) |
| Related tests | quality/TEST_CASES.md |

## PROD-002 Sub-task amount is root quantity times root rate times breakdown percent

| Field | Value |
|---|---|
| Description | A sub-task is priced from its root line, not from its own quantity and rate. |
| Related requirements | R-12, R-19 |
| Approval status | Owner-set or source-stated (see requirement row) |
| Related tests | quality/TEST_CASES.md |

## PROD-003 A sub-task own quantity and rate are ignored

| Field | Value |
|---|---|
| Description | Only the root line quantity and rate set the sub-task amount. |
| Related requirements | R-13 |
| Approval status | Owner-set or source-stated (see requirement row) |
| Related tests | quality/TEST_CASES.md |

## PROD-004 Weights of sub-tasks are not forced to total 100

| Field | Value |
|---|---|
| Description | The breakdown percents may total any value. |
| Related requirements | R-14 |
| Approval status | Owner-set or source-stated (see requirement row) |
| Related tests | quality/TEST_CASES.md |

## PROD-005 BOQ total excludes sub-tasks

| Field | Value |
|---|---|
| Description | The BOQ total shows root lines only (example in the requirement: 5000 not 6500). |
| Related requirements | R-32 |
| Approval status | Owner-set or source-stated (see requirement row) |
| Related tests | quality/TEST_CASES.md |

## PROD-006 Only the latest revision is counted in the dashboard

| Field | Value |
|---|---|
| Description | Earlier revisions are kept but not added to totals. |
| Related requirements | R-52 |
| Approval status | Owner-set or source-stated (see requirement row) |
| Related tests | quality/TEST_CASES.md |

## PROD-007 Progress above 100% is refused or capped

| Field | Value |
|---|---|
| Description | Server refuses progress above 100 percent (compliance-tracker construction-progress-service). |
| Related requirements | R-47 |
| Approval status | Owner-set or source-stated (see requirement row) |
| Related tests | quality/TEST_CASES.md |

## PROD-008 Percentage change on a scheduled task needs PM or above

| Field | Value |
|---|---|
| Description | Only PM or above may change % complete on PATCH /api/schedule/tasks/[id] and the completion route. |
| Related requirements | none in the 111 rows (release change, owner option B 11 Dec 2026) |
| Approval status | Owner-set or source-stated (see requirement row) |
| Related tests | quality/TEST_CASES.md |

## PROD-009 A task created at a non-zero % needs PM or above

| Field | Value |
|---|---|
| Description | A task created at 0% stays open to field users; any other % needs PM. |
| Related requirements | none in the 111 rows (release change, owner 11 Dec 2026) |
| Approval status | Owner-set or source-stated (see requirement row) |
| Related tests | quality/TEST_CASES.md |

## PROD-010 Currency is AED for project amounts

| Field | Value |
|---|---|
| Description | Amounts show AED, not rupees. |
| Related requirements | R-60, R-62 |
| Approval status | Owner-set or source-stated (see requirement row) |
| Related tests | quality/TEST_CASES.md |

## AUTH-001 Tenant isolation: one organisation cannot read another organisation BOQ

| Field | Value |
|---|---|
| Description | Organisation A cannot read organisation B BOQ (test cited: projexa scope route test). Cited file for the compliance-tracker tenant helper is missing on main (see KNOWN_ISSUES). |
| Related requirements | R-A4 |
| Approval status | Owner-set or source-stated (see requirement row) |
| Related tests | quality/TEST_CASES.md |

## E2E-001 BOQ saves without a server error

| Field | Value |
|---|---|
| Description | A BOQ can be saved from the create form. |
| Related requirements | R-01 |
| Approval status | Owner-set or source-stated (see requirement row) |
| Related tests | quality/TEST_CASES.md |

