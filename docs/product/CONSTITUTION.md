# Project constitution: PROJEXA (PRJX), version 0.1.0

| Field | Value |
|---|---|
| Project code | PRJX (owner-confirmed 9 Dec 2026, PROJECTS.json) |
| Version of this document | 0.1.0 |
| Date | 2026-12-12 |
| Owner | Raajat (owner); product scope source named by the owner |

## A. Identity
PROJEXA is a construction and interior project management product: BOQ, scope, progress, billing, reports. Repo `FChecklist/projexa` (main). Live: https://projects.projexa-ai.com (0.3.0, deploy dpl_BdqTGKcjNGF7Cz5sUAck6r9YmHAj, rollback dpl_H6dUxNyY21QMiBXiHiQALDASLAR8). Data for the BOQ and scope API is served by compliance-tracker under `/api/v1/projexa/*`.

## B. Objective
Deliver the owner's 111 Sumeet requirements, each with evidence. Nothing outside those rows is in scope.

## C. Customers
ACCESS REQUIRED: the registry says projexa has zero customers (owner statement 11 Dec 2026).

## D. User types
| User type | What they can do | What they must not do |
|---|---|---|
| Manager and above (PM or higher) | Change % complete on a scheduled task; create a task at a non-zero % | UNKNOWN role mapping for the outbox path (see KNOWN_ISSUES) |
| Field user | Set a task to 0% on create; other field edits | Change % of an existing task |

## E. Scope
In scope: the 111 rows of `platform.sumeet_requirements` only. Out of scope: payments, DNS, mail (owner-only). Source: the DB table, read by SELECT on 12 Dec 2026.

## F. Features and status
- Verified by record: 83
- Partial: 12
- Unverified: 6
- Owner-only: 6
- Not implemented: 3
- Dropped: 1

Full list: product/REQUIREMENTS.md. "Verified by record" means the DB says CLOSED and the cited file is on main; the tests were not re-run.

## G. Business model
None (no customers, owner statement 11 Dec 2026).

## H. Pricing
None set in this product. Pricing text lives on the public pages and is not owner-approved here: ACCESS REQUIRED.

## I. Journeys
Journey tests are in quality/TEST_CASES.md. None has been walked in this docs pass.

## J. Owner-only items
See ops-register projects/P08/BLOCKERS.md (edge redeploy of projexa-api, role mapping, PAUSED status, scope confirmation, Sumeet owner rows R-A1, R-A2, R-A3, R-A5, R-A7, and EXC-ITEM-29..31 meaning).
