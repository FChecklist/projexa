# Test cases with requirement ids (PROJEXA)

Each row is one cited test. Run status: NOT RUN unless stated. Rows marked with a result were run on 12 Dec 2026 on the partner laptop under a coordinator GRANT (`bun test`, projexa main f6a35976, compliance-tracker main 26a54815a; logs C:\dev\s-c2\p08\test-px.log and test-ct.log). Expected results are the requirement text in REQUIREMENTS.md.

| Test id | Requirement | Rule | Cited test file (on main) | Run status |
|---|---|---|---|---|
| T-001 | R-01 | E2E-001 | src/components/ScopeClient.tsx (projexa) | NOT RUN |
| T-002 | R-02 | PROD-001 | src/lib/services/construction-boq-service.ts (ct) | NOT RUN |
| T-003 | R-03 | - | src/lib/services/construction-boq-service.ts (ct) | NOT RUN |
| T-004 | R-04 | - | src/lib/services/construction-boq-service.ts (ct) | NOT RUN |
| T-005 | R-10 | - | src/lib/db/schema.construction-boq-columns.test.ts (ct) | NOT RUN |
| T-006 | R-11 | - | src/components/ScopeCreateClient.tsx (projexa) | NOT RUN |
| T-007 | R-12 | PROD-002 | src/lib/services/construction-boq-service.ts (ct) | NOT RUN |
| T-008 | R-13 | PROD-003 | src/lib/services/construction-boq-service.ts (ct) | NOT RUN |
| T-009 | R-14 | PROD-004 | src/components/ScopeClient.tsx (projexa) | NOT RUN |
| T-010 | R-15 | - | e2e/r15-r30-r31-boq-view-env1.spec.ts (projexa) | NOT RUN |
| T-011 | R-16 | - | src/lib/services/construction-boq-service.ts (ct) | NOT RUN |
| T-012 | R-17 | - | src/lib/services/construction-boq-service.ts (ct) | NOT RUN |
| T-013 | R-18 | - | src/lib/services/construction-boq-service.ts (ct) | NOT RUN |
| T-014 | R-19 | PROD-002 | src/lib/services/construction-boq-service.ts (ct) | NOT RUN |
| T-015 | R-20 | - | src/components/ScopeClient.tsx (projexa) | NOT RUN |
| T-016 | R-21 | - | src/components/ScopeClient.tsx (projexa) | NOT RUN |
| T-017 | R-22 | - | src/lib/services/construction-boq-service.scope-reduction-guard.test.ts (ct) | NOT RUN |
| T-018 | R-23 | - | src/lib/services/construction-boq-service.scope-reduction-guard.test.ts (ct) | NOT RUN |
| T-019 | R-24 | - | src/lib/services/construction-boq-service.revision-variation.test.ts (ct) | NOT RUN |
| T-020 | R-30 | - | src/components/ScopeClient.tsx (projexa) | NOT RUN |
| T-021 | R-31 | - | src/components/ScopeClient.tsx (projexa) | NOT RUN |
| T-022 | R-32 | PROD-005 | src/components/ScopeClient.tsx (projexa) | NOT RUN |
| T-023 | R-33 | - | src/lib/services/construction-reports-service.boq-budget-closure.test.ts (ct) | NOT RUN |
| T-024 | R-40 | - | e2e/r40-work-progress-weighted-subtask-env1.spec.ts (ct) | NOT RUN |
| T-025 | R-41 | - | e2e/r41-r42-r43-work-progress-report-columns-env1.spec.ts (projexa) | NOT RUN |
| T-026 | R-42 | - | e2e/r41-r42-r43-work-progress-report-columns-env1.spec.ts (projexa) | NOT RUN |
| T-027 | R-43 | - | e2e/r41-r42-r43-work-progress-report-columns-env1.spec.ts (projexa) | NOT RUN |
| T-028 | R-44 | - | src/lib/services/construction-reports-service.earned-value.test.ts (ct) | NOT RUN |
| T-029 | R-45 | - | src/lib/services/construction-reports-service.earned-value.test.ts (ct) | NOT RUN |
| T-030 | R-46 | - | src/lib/db/schema.ts (projexa) | NOT RUN |
| T-031 | R-47 | PROD-007 | src/lib/services/construction-progress-service.test.ts (ct) | NOT RUN |
| T-032 | R-48 | - | src/app/api/work-progress/photos/route.test.ts (projexa) | FAIL: 2 of the run tests fail (R-48 closure: "uploads to Storage THEN inserts the DB row... 201" expects 0 uploads on a 400, received 1; "missing veridianEntryId ... 400, NEITHER Storage NOR the DB touched"). Run with the next file: 6 pass, 2 fail (projexa f6a35976). |
| T-033 | R-50 | - | e2e/demo-gate-smoke-env1.spec.ts (ct) | NOT RUN |
| T-034 | R-51 | - | src/lib/services/construction-dashboard-service.test.ts (ct) | NOT RUN |
| T-035 | R-52 | PROD-006 | src/lib/services/construction-reports-service.boq-budget-closure.test.ts (ct) | NOT RUN |
| T-036 | R-60 | PROD-010 | src/components/ScopeClient.tsx (projexa) | NOT RUN |
| T-037 | R-61 | - | src/lib/services/erp-accounting-service.test.ts (ct) | NOT RUN |
| T-038 | R-62 | PROD-010 | src/lib/currency-fallback-env.test.ts (projexa) | PASS (run with photos file; no failure reported for this file, projexa f6a35976). |
| T-039 | R-63 | - | src/lib/services/firm-client-portal-service.test.ts (ct) | FAIL: 1 fail. Org with zero erp_currencies rows expects baseCurrencyCode null (R-63 root cause); the other test in the file passes. Run total 12 with the next files: 11 pass, 1 fail (compliance-tracker 26a54815a). |
| T-040 | R-70 | - | src/lib/services/construction-boq-import-service.ts (ct) | NOT RUN |
| T-041 | R-71 | - | src/lib/services/construction-boq-import-service.test.ts (ct) | NOT RUN |
| T-042 | R-72 | - | src/lib/services/construction-boq-import-service.test.ts (ct) | NOT RUN |
| T-043 | R-80 | - | e2e/r80-r81-r82-copilot-pill-chain-env1.spec.ts (projexa) | NOT RUN |
| T-044 | R-81 | - | e2e/r80-r81-r82-copilot-pill-chain-env1.spec.ts (projexa) | NOT RUN |
| T-045 | R-82 | - | e2e/r80-r81-r82-copilot-pill-chain-env1.spec.ts (projexa) | NOT RUN |
| T-046 | R-90 | - | src/components/ScopeClient.tsx (projexa) | NOT RUN |
| T-047 | R-91 | - | src/lib/errors/error-catalog.test.ts (ct) | NOT RUN |
| T-048 | R-A4 | AUTH-001 | src/app/api/v1/projexa/scope/route.test.ts (ct) | PASS: 3 of 3 (R-A4 cross-org isolation) (compliance-tracker 26a54815a). |
| T-049 | R-B1 | - | e2e/demo-gate-smoke-env1.spec.ts (ct) | NOT RUN |
| T-050 | R-B2 | - | e2e/rb2-boq-create-real-click-and-progress-dropdown-env1.spec.ts (projexa) | NOT RUN |
| T-051 | R-A6 | - | src/lib/dependency-pins.test.ts (ct) | PASS: 5 of 5 (R-A6 nanoid pin) (compliance-tracker 26a54815a). |
| T-052 | R-C01 | - | src/app/api/v1/projexa/permits/route.test.ts (ct) | NOT RUN |
| T-053 | R-C02 | - | src/app/api/v1/projexa/drawings/route.test.ts (ct) | NOT RUN |
| T-054 | R-C03 | - | src/app/api/v1/documents/route.test.ts (ct) | PASS: 2 of 2 (R-C03 documents) (compliance-tracker 26a54815a). |
| T-055 | R-C04 | - | src/app/api/veri-meetings/[id]/minutes/route.test.ts (ct) | NOT RUN |
| T-056 | R-C07 | - | src/lib/services/construction-labour-service.test.ts (ct) | NOT RUN |
| T-057 | R-C08 | - | src/lib/services/construction-materials-service.test.ts (ct) | NOT RUN |
| T-058 | R-C09 | - | src/lib/services/construction-boq-service.ts (ct) | NOT RUN |
| T-059 | R-C10 | - | src/app/api/v1/projexa/schedule/route.test.ts (ct) | NOT RUN |
| T-060 | R-C11 | - | src/lib/services/construction-reports-service.boq-budget-closure.test.ts (ct) | NOT RUN |
| T-061 | R-C12 | - | src/lib/services/pms-time-service.test.ts (ct) | NOT RUN |
| T-062 | R-C13 | - | src/lib/services/construction-boq-service.revision-integration.test.ts (ct) | NOT RUN |
| T-063 | R-C14 | - | src/app/api/v1/construction/site-instructions/route.test.ts (ct) | NOT RUN |
| T-064 | R-C15 | - | src/lib/services/report-share-service.shareable-types.test.ts (ct) | NOT RUN |
| T-065 | R-C16 | - | src/lib/crr/capture.test.ts (ct) | NOT RUN |
| T-066 | R-92 | - | src/components/shell/M24Shell.loaded-chain-reset.test.tsx (projexa) | NOT RUN |
| T-067 | R-93 | - | src/components/BoqDualViewGrid.tsx (projexa) | NOT RUN |
| T-068 | R-94 | - | src/app/api/v1/projexa/milestones/route.test.ts (ct) | NOT RUN |
| T-069 | R-95 | - | e2e/sumeet-billing-milestones-env1.spec.ts (projexa) | NOT RUN |
| T-070 | R-96 | - | src/lib/matrix/m07-sumeet-r96.test.ts (projexa) | NOT RUN |
| T-071 | R-97 | - | src/components/ChangeOrdersClient.test.tsx (projexa) | NOT RUN |
| T-072 | R-98 | - | src/components/ScopeReviseClient.tsx (projexa) | NOT RUN |
| T-073 | R-99 | - | src/app/api/v1/projexa/billing-claims/route.test.ts (ct) | NOT RUN |
| T-074 | R-100 | - | src/components/Project360Client.test.tsx (projexa) | NOT RUN |
| T-075 | EXC-ITEM-01 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-076 | EXC-ITEM-02 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-077 | EXC-ITEM-03 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-078 | EXC-ITEM-04 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-079 | EXC-ITEM-05 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-080 | EXC-ITEM-06 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-081 | EXC-ITEM-07 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-082 | EXC-ITEM-08 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-083 | EXC-ITEM-09 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-084 | EXC-ITEM-10 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-085 | EXC-ITEM-11 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-086 | EXC-ITEM-12 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-087 | EXC-ITEM-13 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-088 | EXC-ITEM-14 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-089 | EXC-ITEM-15 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-090 | EXC-ITEM-16 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-091 | EXC-ITEM-17 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-092 | EXC-ITEM-18 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-093 | EXC-ITEM-19 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-094 | EXC-ITEM-20 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-095 | EXC-ITEM-21 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-096 | EXC-ITEM-22 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-097 | EXC-ITEM-23 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-098 | EXC-ITEM-24 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-099 | EXC-ITEM-25 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-100 | EXC-ITEM-26 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-101 | EXC-ITEM-27 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
| T-102 | EXC-ITEM-28 | - | e2e/sumeet-exceptions-env1.spec.ts (projexa) | NOT RUN |
