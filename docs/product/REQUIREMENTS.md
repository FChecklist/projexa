# Requirements (111 rows)

Source: `platform.sumeet_requirements` (12 Dec 2026). Class is from the audit in ops-register `projects/P08/CURRENT_STATUS.md`. Tests were NOT re-run for this file.

| Row | Area | Requirement | DB status | Class | First cited file |
|---|---|---|---|---|---|
| R-01 | BOQ Create | BOQ saves without server error | DONE - VERIFIED | Verified by record | projexa:src/components/ScopeClient.tsx |
| R-02 | BOQ Create | Line item amount = QTY x RATE | DONE - VERIFIED | Verified by record | ct:src/lib/services/construction-boq-service.ts |
| R-03 | BOQ Create | BOQ with title only and zero lines is allowed | DONE - VERIFIED | Verified by record | ct:src/lib/services/construction-boq-service.ts |
| R-04 | BOQ Create | Missing title rejected naming the field | DONE - VERIFIED | Verified by record | ct:src/lib/services/construction-boq-service.ts |
| R-10 | Weighted Sub-Tasks | Sub-task columns exist in production DB | DONE - VERIFIED (production columns conf | Verified by record | ct:src/lib/db/schema.construction-boq-columns.test.ts |
| R-11 | Weighted Sub-Tasks | Sub-task enterable in create form (Item Code / Parent Item Code / Breakdown %) | DONE - VERIFIED | Verified by record | projexa:src/components/ScopeCreateClient.tsx |
| R-12 | Weighted Sub-Tasks | Sub-task amount = ROOT qty x ROOT rate x breakdown % | DONE - VERIFIED (break-restore OBSERVED, | Verified by record | ct:src/lib/services/construction-boq-service.ts |
| R-13 | Weighted Sub-Tasks | Sub-task own QTY and RATE ignored | DONE - VERIFIED (break-restore OBSERVED, | Verified by record | ct:src/lib/services/construction-boq-service.ts |
| R-14 | Weighted Sub-Tasks | Weights NOT forced to sum to 100 | DONE - VERIFIED (break-restore OBSERVED, | Verified by record | projexa:src/components/ScopeClient.tsx |
| R-15 | Weighted Sub-Tasks | Running total of child percentages shown per parent | BUILT IN PROJEXA - CORRECTED BY CHAT 22  | Verified by record | projexa:e2e/r15-r30-r31-boq-view-env1.spec.ts |
| R-16 | Weighted Sub-Tasks | Child with parent but no percentage rejected | DONE - VERIFIED (R75 Phase 3, commit b67 | Verified by record | ct:src/lib/services/construction-boq-service.ts |
| R-17 | Weighted Sub-Tasks | Parent code matching nothing rejected | DONE - VERIFIED (R75 Phase 3, commit b67 | Verified by record | ct:src/lib/services/construction-boq-service.ts |
| R-18 | Weighted Sub-Tasks | Circular reference rejected without hanging | DONE - VERIFIED (R74 Phase 13, commit 2f | Verified by record | ct:src/lib/services/construction-boq-service.ts |
| R-19 | Weighted Sub-Tasks | Nested sub-task prices off the ROOT | DONE - VERIFIED (R74 Phase 13, commit 2f | Verified by record | ct:src/lib/services/construction-boq-service.ts |
| R-20 | Revisions | Revision preserves parent links and breakdown % | DONE - VERIFIED | Verified by record | projexa:src/components/ScopeClient.tsx |
| R-21 | Revisions | Revision variation vs prior shown | DONE - VERIFIED (2nd-audit re-confirmed  | Verified by record | projexa:src/components/ScopeClient.tsx |
| R-22 | Revisions | Removing a line WITH progress is BLOCKED | DONE - VERIFIED (2nd-audit re-confirmed  | Verified by record | ct:src/lib/services/construction-boq-service.scope-reduction-guard.test.ts |
| R-23 | Revisions | Reducing qty on a line WITH progress is BLOCKED | DONE - VERIFIED (2nd-audit re-confirmed  | Verified by record | ct:src/lib/services/construction-boq-service.scope-reduction-guard.test.ts |
| R-24 | Revisions | Percentage-only change detected as variation | DONE - VERIFIED (2nd-audit re-confirmed  | Verified by record | ct:src/lib/services/construction-boq-service.revision-variation.test.ts |
| R-30 | BOQ View | Sumeet can SEE line items of a BOQ | DONE - VERIFIED | Verified by record | projexa:src/components/ScopeClient.tsx |
| R-31 | BOQ View | Sub-task rows indented and labelled % of parent | DONE - VERIFIED | Verified by record | projexa:src/components/ScopeClient.tsx |
| R-32 | BOQ View | BOQ total EXCLUDES sub-tasks (5000 not 6500) | DONE - VERIFIED | Verified by record | projexa:src/components/ScopeClient.tsx |
| R-33 | Reports Roll-up | BACKEND roll-up excludes sub-tasks | CONFIRMED LIVE 2026-09-04 (R74 Phase 5)  | Verified by record | ct:src/lib/services/construction-reports-service.boq-budget-closure.test.ts |
| R-40 | Work Progress | Record partial progress against a weighted sub-task | DEMOTED 2026-12-10 from CLOSED by 111-ro | Partial | ct:e2e/r40-work-progress-weighted-subtask-env1.spec.ts |
| R-41 | Work Progress | Previous % / Current % / Total % columns | BUILT - VERIFIED, all gating UAT tests P | Verified by record | projexa:e2e/r41-r42-r43-work-progress-report-columns-env1.spec.ts |
| R-42 | Work Progress | Previous Qty / Current Qty / Total Qty columns | BUILT - VERIFIED, all gating UAT tests P | Verified by record | projexa:e2e/r41-r42-r43-work-progress-report-columns-env1.spec.ts |
| R-43 | Work Progress | Cum Amt / Current Amt / Balance Amt columns | BUILT - VERIFIED, all gating UAT tests P | Verified by record | projexa:e2e/r41-r42-r43-work-progress-report-columns-env1.spec.ts |
| R-44 | Work Progress | Parent cum qty = SUM(child cum qty x breakdown %) | BUILT - VERIFIED, all gating UAT tests P | Verified by record | ct:src/lib/services/construction-reports-service.earned-value.test.ts |
| R-45 | Work Progress | Parent % complete = cum amount / total amount | BUILT - VERIFIED, all gating UAT tests P | Verified by record | ct:src/lib/services/construction-reports-service.earned-value.test.ts |
| R-46 | Work Progress | Progress recorded twice keeps history and does not double count | DONE - VERIFIED (break-restore OBSERVED  | Verified by record | projexa:src/lib/db/schema.ts |
| R-47 | Work Progress | Progress above 100% rejected or capped | BUILT SERVER-SIDE - CORRECTED BY CHAT 22 | Verified by record | ct:src/lib/services/construction-progress-service.test.ts |
| R-48 | Work Progress | Daily progress report with photos | DONE - VERIFIED (R75 Phase 3, projexa co | Unverified | projexa:src/app/api/work-progress/photos/route.test.ts |
| R-50 | Dashboard | R-50 (EXPANDED per D91, claude_log id 375): the system maintains an INTERNAL view and a CUSTOMER-FACING view o | DEMOTED 2026-12-10 from CLOSED by 111-ro | Partial | ct:e2e/demo-gate-smoke-env1.spec.ts |
| R-51 | Dashboard | Dashboard earned value matches progress | DONE | Verified by record | ct:src/lib/services/construction-dashboard-service.test.ts |
| R-52 | Dashboard | Only the LATEST revision is counted | CONFIRMED LIVE 2026-09-04 (R74 Phase 5)  | Verified by record | ct:src/lib/services/construction-reports-service.boq-budget-closure.test.ts |
| R-60 | Currency | BOQ amounts show AED not rupee | DONE - VERIFIED | Verified by record | projexa:src/components/ScopeClient.tsx |
| R-61 | Currency | Currency is an ORG SETTING stored as data | DONE - VERIFIED | Verified by record | ct:src/lib/services/erp-accounting-service.test.ts |
| R-62 | Currency | Dashboard and other screens show AED | CONFIRMED LIVE 2026-09-04 (R74 Phase 5)  | Unverified | projexa:src/lib/currency-fallback-env.test.ts |
| R-63 | Currency | projexa_demo_org has no currency row - would fall back to rupee | FIXED AT SOURCE - provisioning now persi | Unverified | ct:src/lib/services/firm-client-portal-service.test.ts |
| R-70 | Import | Load Sumeet real xlsx with sub-tasks and weights | DONE - VERIFIED, REGRESSION RE-FIXED 202 | Verified by record | ct:src/lib/services/construction-boq-import-service.ts |
| R-71 | Import | Malformed row rejected readably | BUILT - malformed-row handling verified  | Verified by record | ct:src/lib/services/construction-boq-import-service.test.ts |
| R-72 | Import | Column mapping matches his headers | DONE - VERIFIED (break-restore OBSERVED  | Verified by record | ct:src/lib/services/construction-boq-import-service.test.ts |
| R-80 | Selection Layer | ONE full pill path works end to end | DONE - VERIFIED (PM, 2026-09-13, real CI | Verified by record | projexa:e2e/r80-r81-r82-copilot-pill-chain-env1.spec.ts |
| R-81 | Selection Layer | NO visible pill may be unwired - hide the other 402 | DONE - VERIFIED (PM, 2026-09-13, real CI | Verified by record | projexa:e2e/r80-r81-r82-copilot-pill-chain-env1.spec.ts |
| R-82 | Assistant | Assistant either reaches project data or is hidden | DONE - VERIFIED (PM, 2026-09-13, real CI | Verified by record | projexa:e2e/r80-r81-r82-copilot-pill-chain-env1.spec.ts |
| R-90 | Error Visibility | Real backend message shown in the toast | DONE - VERIFIED (2026-09-30, claude-code | Verified by record | projexa:src/components/ScopeClient.tsx |
| R-91 | Error Visibility | Cold start Failed to fetch on first submit | DONE - VERIFIED (break-restore OBSERVED, | Verified by record | ct:src/lib/errors/error-catalog.test.ts |
| R-A1 | Security | Demo admin password rotated before any prospect sees product | DEMOTED 2026-12-10 from CLOSED by 111-ro | Owner-only | - |
| R-A2 | Security | Live GitHub PAT in a clone remote URL rotated | DEMOTED 2026-12-10 from CLOSED by 111-ro | Owner-only | - |
| R-A3 | Security | compliance-tracker repo visibility decision | DEMOTED 2026-12-10 from CLOSED by 111-ro | Owner-only | - |
| R-A4 | Security | Tenant isolation - org A cannot read org B BOQ | PASS | Unverified | ct:src/app/api/v1/projexa/scope/route.test.ts |
| R-A5 | Legal | Review of GPLv3 ERPNext / scraped / reverse-engineered code | DEMOTED 2026-12-10 from CLOSED by 111-ro | Owner-only | - |
| R-B1 | Test | ONE Playwright smoke test over the proven path | CLOSED 2026-09-13 (R86, PM session): all | Verified by record | ct:e2e/demo-gate-smoke-env1.spec.ts |
| R-B2 | Gate | DEMO GATE - TC-01 TC-10 TC-11 TC-30 TC-40 TC-90 each pass TWICE | DEMOTED 2026-12-10 from CLOSED by 111-ro | Partial | projexa:e2e/rb2-boq-create-real-click-and-progress-dropdown-env1.spec.ts |
| R-A6 | Security | nanoid CVE-2026-67213 fix merged into veridian-ui-kit | DONE - VERIFIED, MERGED (R75 Part 2 Phas | Unverified | ct:src/lib/dependency-pins.test.ts |
| R-A7 | Legal | veridian-ui-kit repo visibility decision | DEMOTED 2026-12-10 from CLOSED by 111-ro | Owner-only | - |
| R-C01 | Module: Permits | Permits register - data entry, upload PDF, permit name, issue date, end date | DONE | Verified by record | ct:src/app/api/v1/projexa/permits/route.test.ts |
| R-C02 | Module: Drawings & 3D | Upload drawings and 3D walkthroughs | DONE | Verified by record | ct:src/app/api/v1/projexa/drawings/route.test.ts |
| R-C03 | Module: Documents | Document store - any email, permit-related etc | DONE (WIRED, no second table) | Unverified | ct:src/app/api/v1/documents/route.test.ts |
| R-C04 | Module: MoMs | Live-create Minutes of Meeting, save as PDF, share to WhatsApp | DONE | Verified by record | ct:src/app/api/veri-meetings/[id]/minutes/route.test.ts |
| R-C07 | Module: Manpower | Manpower DB (ID, Name, Trade, Salary), daily attendance, trade-wise summary, daily cost report | DONE | Verified by record | ct:src/lib/services/construction-labour-service.test.ts |
| R-C08 | Module: Material | Material database, material inbound, spec, cost, qty | DONE | Verified by record | ct:src/lib/services/construction-materials-service.test.ts |
| R-C09 | Module: Budget | Budget % defaults to 25%, changeable per scope item; vendor name + vendor amount per scope item; budget summar | DONE - CAVEAT: vendor NAME resolution is | Verified by record | ct:src/lib/services/construction-boq-service.ts |
| R-C10 | Module: Schedule | Project schedule | VERIFIED LIVE 24 AUG (R42 seq1) - task + | Verified by record | ct:src/app/api/v1/projexa/schedule/route.test.ts |
| R-C11 | Module: Reports | Revenue / Budget / Actual, scope-wise and category-wise. ALL REPORTS IN DASHBOARD FORMAT AND INTERACTIVE | CLOSED 2026-09-11 (PM): all 7 components | Verified by record | ct:src/lib/services/construction-reports-service.boq-budget-closure.test.ts |
| R-C12 | Module: Design Studio | Daily timesheets - designer enters daily work, manager validates on review. Date/Project/Category/Task/Hours.  | DROPPED BY OWNER 7 Dec 2026 -- Design St | Dropped | ct:src/lib/services/pms-time-service.test.ts |
| R-C13 | Scope / Variations | Negative variation must be checked against WPR in case work is already done | ALREADY IN BACKEND - CONFIRMS R-22/R-23 | Verified by record | ct:src/lib/services/construction-boq-service.revision-integration.test.ts |
| R-C14 | Scope / Variations | Upload site instruction form | DONE (SCHEMA-ASSUMED-INDUSTRY-STANDARD) | Verified by record | ct:src/app/api/v1/construction/site-instructions/route.test.ts |
| R-C15 | Export / Share | Save reports as PDF and share to WhatsApp | CLOSED 2026-09-11 (PM): all 7 components | Verified by record | ct:src/lib/services/report-share-service.shareable-types.test.ts |
| R-C16 | Platform: Institutional Memory (CRR) | CRR (Capture / Recall / Reuse): a generic backend capability. CAPTURE -- any artefact from any source (upload, | DEMOTED 2026-12-10 from CLOSED by 111-ro | Partial | ct:src/lib/crr/capture.test.ts |
| R-C17 | Platform: Email Engine | Owner-initiated 2026-09-13 (not from Sumeet's original spec -- tracked in this register at the owner's explici | DROPPED BY OWNER 7 Dec 2026 -- email eng | Owner-only | - |
| R-92 | PROJEXA UX / Left-Right Sync | Left rail and right pane must stay in sync both ways: (1) pressing any left-rail button/module opens the match | CLOSED | Verified by record | projexa:src/components/shell/M24Shell.loaded-chain-reset.test.tsx |
| R-93 | PROJEXA: BOQ 4 variables | BOQ must track 4 variables: CONTRACT VALUE (unit numbers + unit price in contract value) and PROJECT VALUE (un | DEMOTED 2026-12-10 from CLOSED by 111-ro | Partial | projexa:src/components/BoqDualViewGrid.tsx |
| R-94 | PROJEXA: Timelines AND Milestones (distinct) | A project must show TIMELINES and MILESTONES as two different things, both usable in the UI. Owner directive 2 | DEMOTED 2026-12-10 from CLOSED by 111-ro | Partial | ct:src/app/api/v1/projexa/milestones/route.test.ts |
| R-95 | PROJEXA: Billing milestones (write UI) | Billing milestones must be a real, usable feature -- not just visible as a count. Owner directive 2026-09-18,  | DEMOTED 2026-12-10 from CLOSED by 111-ro | Partial | projexa:e2e/sumeet-billing-milestones-env1.spec.ts |
| R-96 | PROJEXA: Scope of work | Scope of work in a project must be a real, usable concept in PROJEXA. Owner directive 2026-09-18, Sumeet requi | DEMOTED 2026-12-10 from CLOSED by 111-ro | Partial | projexa:src/lib/matrix/m07-sumeet-r96.test.ts |
| R-97 | PROJEXA: Change of scope of work | Change of scope of work in a project must work end-to-end. Owner directive 2026-09-18, Sumeet requirement (new | DEMOTED 2026-12-10 from CLOSED by 111-ro | Partial | projexa:src/components/ChangeOrdersClient.test.tsx |
| R-98 | PROJEXA: BOQ change from scope change | BOQ must change/track when scope of work changes. Owner directive 2026-09-18, Sumeet requirement (new) #6. | DEMOTED 2026-12-10 from CLOSED by 111-ro | Partial | projexa:src/components/ScopeReviseClient.tsx |
| R-99 | PROJEXA: Combined change/billing/milestone/timeline analysis | For a project: one combined analysis view over change of BOQ, change of scope, billing, milestones, and timeli | DEMOTED 2026-12-10 from CLOSED by 111-ro | Partial | ct:src/app/api/v1/projexa/billing-claims/route.test.ts |
| R-100 | PROJEXA: Profit and Loss analysis | Profit and loss analysis for the project. Owner directive 2026-09-18, Sumeet requirement (new) #8. | DEMOTED 2026-12-10 from CLOSED by 111-ro | Partial | projexa:src/components/Project360Client.test.tsx |
| EXC-ITEM-01 | Exceptions | Extra work is done, never captured | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-02 | Exceptions | Extra work is done, never billed | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-03 | Exceptions | Site builds from the drawing but not confirmed | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-04 | Exceptions | Site builds from the old drawing | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-05 | Exceptions | Approvals stuck | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-06 | Exceptions | Wrong approval given | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-07 | Exceptions | Work without approval happened | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-08 | Exceptions | Work happened not captured | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-09 | Exceptions | Work happened not billed | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-10 | Exceptions | Work disputed with vendor | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-11 | Exceptions | Work disputed by customer | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-12 | Exceptions | Customer complained | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-13 | Exceptions | New SCOPE OF WORK decided | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-14 | Exceptions | New BOQ decided | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-15 | Exceptions | Approval from customer on new SCOPE OF WORK | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-16 | Exceptions | Approval from customer on new BOQ | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-17 | Exceptions | Approvals given without comparing SCOPE OF WORK AND BOQ | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-18 | Exceptions | Material ordered WITHOUT SCOPE OF WORK AND BOQ | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-19 | Exceptions | Material ordered twice, or late | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-20 | Exceptions | The daily report never arrives | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-21 | Exceptions | Manpower on paper, payroll disputes | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-22 | Exceptions | Multiple versions of the BOQ -- which one is final, which is worked upon | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-23 | Exceptions | Subcontractor invoices don't match the work | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-24 | Exceptions | Snags lost, retention held | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-25 | Exceptions | The user decides from memory | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-26 | Exceptions | The user forgets | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-27 | Exceptions | The user doesn't remember | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-28 | Exceptions | The user reports wrong but it should be caught by software | DONE - VERIFIED (2026-09-30, ct PR #2004 | Verified by record | projexa:e2e/sumeet-exceptions-env1.spec.ts |
| EXC-ITEM-29 | Exceptions (META) | The software should do all above (META) | DEMOTED 2026-12-10 from CLOSED by 111-ro | Not implemented | - |
| EXC-ITEM-30 | Exceptions (META) | The software should have proper engine, wiring, logic, calculation for all above (META) | DEMOTED 2026-12-10 from CLOSED by 111-ro | Not implemented | - |
| EXC-ITEM-31 | Exceptions (META) | PROJEXA-AI.COM should be able to capture, analyze, fix all of these as software for every project (META) | DEMOTED 2026-12-10 from CLOSED by 111-ro | Not implemented | - |
