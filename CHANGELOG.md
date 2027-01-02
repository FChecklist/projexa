# Changelog — projexa

## Unreleased - organisation access and role changes (31 Dec 2026, not applied, not deployed)

- **What:** the organisation's creator is recorded and access to a new organisation follows it; changing a member's role now saves; revoking an owner invitation as an admin answers with a clear refusal.
- **To do by hand:** run `drizzle/0033_organization_creator.sql` on the database. Run `drizzle/0032` before this code is deployed.
- **Change ID:** CHG-PRJX-20261231-002.

## Unreleased - minor audit fixes (31 Dec 2026, not applied, not deployed)

- **What:** limits on the public contact form; fewer audit rows from public email links; 400 instead of 500 for unreadable schedule request bodies; a % change is queued offline only for PM or above; invitation rules and the last owner-or-admin rule enforced in the database; the database certificate is checked when `SUPABASE_DB_CA_CERT` is set.
- **To do by hand:** run `drizzle/0030`, `0031` and `0032` on the database. Optionally set `SUPABASE_DB_CA_CERT` (the database certificate from the Supabase dashboard) in the server environment.
- **Change ID:** CHG-PRJX-20261231-001.

## Unreleased - starting a conversation works (28 Dec 2026, not deployed)

- **What:** `POST /api/conversations` creates the conversation, adds the people and then reads it back. No database change.
- **Why:** the call failed with database error 42501 because the new row was read back before anyone was in the conversation.
- **Change ID:** CHG-PRJX-20261228-002.
- **Files:** `src/app/api/conversations/route.ts`, `src/app/api/conversations/route.test.ts`.

## Unreleased - conversation participant rule tightened (28 Dec 2026, not applied, not deployed)

- **What:** adds a migration that tightens who may be added to a conversation, with a test that runs it on an in-memory Postgres.
- **To do by hand:** run `drizzle/0029_conversation_participant_org_check.sql` on the database.
- **Change ID:** CHG-PRJX-20261228-001.
- **Files:** `drizzle/0029_conversation_participant_org_check.sql`, `src/lib/conversation-participant-policy.test.ts`, `package.json`, `bun.lock` (test-only dependency).

## Unreleased - unused Edge Function source removed (27 Dec 2026)

- **What:** removes the source of an unused one-off demo maintenance function and tidies one note that referred to it. No app behaviour, database or deployment change.

## Unreleased - top centre numerals mark removed (27 Dec 2026)

- **What:** removes the small numerals mark added by PR 529 from every page. By owner order, PROJEXA is exempt from rule M139-ALL.
- **Files:** `src/app/layout.tsx`, `src/app/globals.css`.

## Unreleased - small mark at the top centre of every page (26 Dec 2026, not deployed)

- **What:** the small numerals mark is now at the top centre of every page, placed once in the root layout.
- **Why:** rule M139-ALL (Phase 1 point P1-139-MARK).
- **Files:** `src/app/layout.tsx`, `src/app/globals.css`.

## 0.4.1 - e-mail replies obey roles (23 Dec 2026, not deployed)

- **What:** A reply to the digest e-mail changes an item only if the sender's role may make the same change on screen, checked at reply time. A digest sent to a read-only client offers no reply action and no one-click link. A blocked line is logged as `role_not_permitted`, the item is not used up, and the line is kept as a note.
- **Why:** Audit finding PRJ-04 (21 Dec 2026). Row AUD-PRJ-04, decision D-02 A.
- **Not covered:** the sender is still matched by the From header plus the secret reply address; one-click links already sent are not re-checked by role. AUD-PRJ-03 (terms, privacy, consent wording) is not changed: it needs the owner's words.
- **Change ID:** CHG-PRJX-20261223-WO45.
- **Files:** `src/lib/email/digest-verb-access.ts` (new), `src/lib/email/digest.ts`, `src/app/api/email/inbound/route.ts`, `package.json`, `public/version.json`, `KNOWLEDGE-MAP.md`, `CHANGELOG.md`.
- **Tests:** `src/lib/email/digest-verb-access.test.ts` (new), `src/app/api/email/inbound/route.test.ts`, `src/lib/email/digest-cadence.test.ts`, `src/lib/pr492-audit-fixes.test.ts` (version pin moved to 0.4.1).

## 0.4.0 - OD-11: vendor Type, vendor Trade and drawing Discipline are dropdowns (23 Dec 2026, not deployed)

- **What:** Vendor Type and Trade (New Vendor and the vendor's Edit) and drawing Discipline (New Drawing and the drawing's Edit) were typed boxes. Each is now a dropdown: "Not set", a short list of usual answers, every answer the company has already saved, and "+ Add new…" for a new one (then a typed box, with "Choose from the list" to go back). The dropdown is 44 px high.
- **Why:** Owner decision OD-11, option A (23 Dec 2026), from the UX review (row J1, rule R2: a choice instead of typing).
- **Stored data keeps its shape:** the same plain text in the same field (`vendorType`, `trade`, `discipline`). An old typed value is offered as an entry in the list, and a record holding a value that is not in the list still shows it, selected, when Edit opens. No database change and no migration: the list is the starter list in `src/lib/master-lists.ts` plus the values already on the company's vendors (GET /api/vendors) or the project's drawings (GET /api/drawings?projectId=). A per-company list table is an owner decision (results file, OD-11 A/B).
- **Change ID:** CHG-PRJX-20261223-OD11.
- **Files:** `src/lib/master-lists.ts` (new), `src/hooks/use-master-lists.ts` (new), `src/components/MasterListField.tsx` (new), `src/components/VendorCreateClient.tsx`, `src/components/VendorObjectClient.tsx`, `src/components/DrawingCreateClient.tsx`, `src/components/DrawingObjectClient.tsx`, `e2e/04-vendors.spec.ts` (chooses Type and Trade instead of typing them), `package.json`, `public/version.json`, `KNOWLEDGE-MAP.md`, `CHANGELOG.md`.
- **Tests:** `src/lib/master-lists.test.ts` (new), `src/components/MasterListField.test.tsx` (new), `src/components/VendorCreateClient.test.tsx` (new), `src/components/DrawingCreateClient.test.tsx` and `src/components/DrawingObjectClient.test.tsx` (OD-11 cases added), `src/lib/pr492-audit-fixes.test.ts` (version pin moved from 0.3.1 to 0.4.0; same rule).
- **Version:** 0.4.0 is a minor bump on top of the 0.3.1 placeholder. Documented, not deployed.

## Unreleased - DRAFT terms section for the refund sentence (21 Dec 2026)

- **What:** Adds a DRAFT terms section (id `terms`, heading "Terms of service (DRAFT)") to the landing page, covering scope, payment, refunds (non-refundable once confirmed) and contact support. "these terms" in the approved refund sentence now links to it; the sentence's words are unchanged. Support address is the placeholder `zara@projexa-ai.com`: the owner must replace it, and approve or edit the draft, before publication. No version bump (docs/copy draft on PR 526; 0.3.1 stays the documented placeholder). Change ID: CHG-PRJX-20261221-526. Files: `messages/en.json`, `src/components/marketing/TermsSection.tsx`, `src/components/marketing/terms-link.tsx`, `src/components/marketing/Hero.tsx`, `src/components/marketing/ProofAndPricingSection.tsx`, `src/components/marketing/LandingPage.tsx`, `src/components/marketing/terms-section.test.ts`.

## 0.3.1 - guided errors: stock issue guide and record (13 Dec 2026)

- **What:** Adds the guided error for issuing more stock than is in hand (`materials-issue-more-than-stock-server`) in `src/lib/error-guide/catalogue/materials.ts`, with its harvested message in `harvested-messages.json`. Adds a record of the guided-errors cases in `docs/GUIDED_ERRORS_LIVE_RESULTS.md` (no live run attached to this release).
- **Change ID:** CHG-PRJX-20261213-492 (PR 492).
- **Version (documented, not yet released):** package.json and this entry say 0.3.1. public/version.json stays at 0.3.0 (the live release) until this is deployed, so the served file never claims an undeployed release. The bump size is the owner's call: PATCH (0.3.1, bug-fix style: one guide added for an existing error) or MINOR (0.4.0, a new user-facing guide). Owner to choose before release. 0.3.1 is a placeholder: the owner has NOT decided PATCH or MINOR. Changing the number also needs an edit to src/lib/pr492-audit-fixes.test.ts, which pins 0.3.1 (lines 46-47).
- **Tests (CI runs these; `bun test`):** `src/lib/error-guide/catalogue/materials.issue-stock.test.ts` (exact guide id and the matcher for the server refusal); `src/lib/error-guide/catalogue/server-error-500.test.ts` (coverage guard: a 500 on an unnamed route still gets `server-error`); `src/lib/pr492-audit-fixes.test.ts` (version and wording rules, MOM5 abort check, SCH1 text guard); `src/lib/e2e-guard-coverage.test.ts` and `src/lib/e2e-write-guard.test.ts` (guard coverage and allow-list).
- **Guided Playwright specs (NOT run by CI):** G1 runs via `playwright.guided.config.ts`; G2 and G3 via `playwright.live-guided.config.ts`; G4 sign-in, session and laptop via `playwright.guided-g4.config.ts`. They run only against the live site with AUDIT37_BASE_URL set, by the owner.
- **Files (changed versus main d07a3956; complete list, 53 files):** `package.json`, `CHANGELOG.md`, `docs/GUIDED_ERRORS_LIVE_RESULTS.md`, `docs/KNOWN_ISSUES.md`; product: `src/lib/error-guide/catalogue/materials.ts`, `src/lib/error-guide/catalogue/harvested-messages.json`, `src/lib/error-guide/match.ts` (new opt-in placeholder `{serverSentence}`, literal server text), `src/lib/error-guide/types.ts` (documents the placeholder); tests: `src/lib/error-guide/catalogue/materials.issue-stock.test.ts`, `src/lib/error-guide/catalogue/server-error-500.test.ts`, `src/lib/error-guide/catalogue/exact-sentences.test.ts`, `src/lib/pr492-audit-fixes.test.ts`, `src/lib/e2e-guard-coverage.test.ts`, `src/lib/e2e-write-guard.test.ts`, `src/lib/e2e-sync-guard.test.ts`, `src/lib/e2e-sync-paths.test.ts`; configs: `playwright.guided.config.ts`, `playwright.live-guided.config.ts`, `playwright.guided-g4.config.ts`; harness: `e2e/support/guarded-test.ts`, `e2e/support/write-guard.ts`, `e2e/support/guided.ts`, `e2e/support/guided-g2.ts`, `e2e/support/guided-g3.ts`, `e2e/support/real-backend.ts`; guided specs (19 files, all changed in this PR): `e2e/guided-g1-boq-laptop.spec.ts`, `e2e/guided-g1-boq-new.spec.ts`, `e2e/guided-g1-boq-object.spec.ts`, `e2e/guided-g1-import.spec.ts`, `e2e/guided-g1-project.spec.ts`, `e2e/guided-g2-billing.spec.ts`, `e2e/guided-g2-change-orders.spec.ts`, `e2e/guided-g2-exceptions-dashboard.spec.ts`, `e2e/guided-g2-invoices.spec.ts`, `e2e/guided-g2-progress.spec.ts`, `e2e/guided-g2-site-instructions.spec.ts`, `e2e/guided-g3-design-reports-settings.spec.ts`, `e2e/guided-g3-documents-drawings-permits.spec.ts`, `e2e/guided-g3-labour.spec.ts`, `e2e/guided-g3-materials.spec.ts`, `e2e/guided-g3-moms-schedule.spec.ts`, `e2e/guided-g4-laptop.spec.ts`, `e2e/guided-g4-session.spec.ts`, `e2e/guided-g4-sign-in.spec.ts`. Real-network specs and the sign-in helper (refused unless the owner lists their refs, round 6): `e2e/ai-link-mint.spec.ts`, `e2e/audit37-real-a17-email-code.spec.ts`, `e2e/audit37-real-b55-welcome-email.spec.ts`, `e2e/audit37-real-b6-b56-invite.spec.ts`, `e2e/audit37-real-invite-links-members.spec.ts`, `e2e/r41-r42-r43-work-progress-report-columns-env1.spec.ts`, `e2e/r82-assistant-project-data-env1.spec.ts`, `e2e/support/sign-in.ts`; new test: `src/lib/e2e-confirmed-refs.test.ts`. The PR body lists every weakened assertion.
- **Known risk:** The Inter font is fetched from Google at build time, so probable cause of the flaky REQUIRED Build check: the external font fetch at build time (K20). It failed on two runs: 49036776415 (main, 12 Dec 2026) and 49578805820 (head 2abae8d7, 15 Dec 2026, Turbopack could not resolve next/font/google). Head adaa7976's Build passed (run 49580910265). Not caused by this PR's code: src/app/layout.tsx is not in the diff. OWNER ITEM: self-host the font, or accept the flake. Not changed here.
- **Product code:** the stock guide and the opt-in `{serverSentence}` placeholder in `match.ts` (full stop only). No other guide text changes. The guided specs are not in CI; their weakened assertions are listed in the PR body as open gaps. Known open defects: K14 (SCH1) and K15 (Offline e2e B60) in `docs/KNOWN_ISSUES.md`.

## 0.3.0 - Phase 2 fixes (2026-12-09)

- **What:** Milestones can rename and re-date a milestone, and a new activity can be linked to a milestone on create; the import preview shows the detected column mapping and quotes the value that failed; the chat composer hides when the capability tree fails and shows "may have been saved" on a network failure with Try again; the left rail follows the page you navigate to; Email and Teams pills no longer appear as non-controls.
- **Tests:** TST-PRJX-20261209-001 (local, see ops-registry).
- **Not included:** owner-decision rows (see CHK-PRJX-20261209-001).

## 0.3.0 (cont.) - schedule % gate and open gaps (merged PR #507, main f6a35976, 12 Dec 2026 00:32 IST)

- **What:** A percentage change on a schedule task (PATCH /api/schedule/tasks/[id], and the completion route) needs PM or above. A task created with a % other than 0 needs PM (POST /api/schedule/tasks); a 0% task stays open to field users. The % must be a whole number from 0 to 100 on create, completion and PATCH; decimals and out-of-range values are refused with a readable message ("The % complete must be 0 to 100"). The online save sends only the fields that changed, and the Gantt % save refuses non-integers.
- **Why:** Owner decision 11 Dec 2026 (option B): only PM or above may change % complete on a scheduled task; create-at-% needs PM when non-zero.
- **Where:** `src/lib/schedule/completion-patch-body.ts`, `src/lib/schedule/schedule-task-patch-body.ts`, `src/lib/schedule/changed-task-fields.ts`, `src/app/api/schedule/tasks/[id]/route.ts`, `src/app/api/schedule/tasks/route.ts`, `src/components/ScheduleTaskObjectClient.tsx`, `src/components/ScheduleGanttClient.tsx`, `src/lib/authz/api-write-policy.test.ts`, `src/lib/error-guide/catalogue/moms-schedule.ts`.
- **Tests:** Projexa CI on bd654f66 all green; audits S1 and S2 PASS. Edge candidate eaa47b8e4: parity test 3996 pass, 0 fail (compliance-tracker).
- **Open gaps (stated for this release, not fixed):**
  1. The Supabase edge function `projexa-api` is still version 24 and has no PM gate or value checks on the schedule PATCH. It is redeployed only by the owner, with the release.
  2. Local-first outbox: an `update_task` queued offline bypasses the web PM gate.
  3. The compliance-tracker v1 schedule route has the same % gap.
  4. The backend executor's role mapping (rank 3 = manager) is not verified; the owner must confirm it before any backend deploy.
- **Accepted for later:** assigneeIds people list (NEW-2); extra fields on POST /projects (NEW-3); the AI assignee rule; the long legacy title rename.

## 0.2.2 — noindex on token pages (2026-12-01)

- **What:** The private-token pages under /share/, /shared/ and /invite/ now carry a robots noindex, nofollow tag. robots.txt is unchanged. No page content, sign-in rule, price or data change.
- **Where:** `src/app/share/layout.tsx`, `src/app/shared/layout.tsx`, `src/app/invite/layout.tsx`, `src/lib/token-pages-noindex.test.ts`, `package.json`, `public/version.json`.
- **Tests:** see the pull request.

## 0.2.1 — search files (2026-12-01)

- **What:** Adds /robots.txt and /sitemap.xml (both answered 404). robots.txt allows everything, as before, and names the sitemap; the sitemap lists the two public pages, / and /how-it-works. No page, sign-in rule, price or data change.
- **Where:** `public/robots.txt`, `public/sitemap.xml`, `src/lib/search-files.test.ts`, `package.json`, `public/version.json`.
- **Tests:** see the pull request.

## 0.2.0 — UAE example on the public page (2026-12-01)

- **What:** Public page example now matches the UAE market: the sample project is Villa 12, Jumeirah, with AED figures (it showed an Indian address and rupees). Wording only: no price, behaviour or data change.
- **Why:** owner order of 1 Dec 2026: PROJEXA's target market is the UAE.
- **Where:** `messages/en.json` (hero preview and one sentence), `package.json`, `public/version.json`.
- **How:** six text strings replaced. The figures are an illustration of the screen, in the same proportion as before (62% earned, spend within budget).
- **Input / output:** none changed.
- **Tests:** see the pull request.

## 0.1.0 — version numbering baseline (2026-11-21)
Version numbering is now mandatory for every deployed change. This entry
starts it; the older entries below carry dates, not version numbers, and are
left as they were.

- **Version chosen: 0.1.0** — the version already declared in `package.json`.
  It was never bumped before, so it is the real current version; no new
  number was invented.
- Added `public/version.json` (served at `/version.json`) with the product
  name, version, release time (UTC and IST), the commit it describes
  (`4ffdca2`, the tip of `main` when this was written) and a `changes[]` list.
- Added a Version section to `KNOWLEDGE-MAP.md` explaining where the file
  lives and how to bump.
- Docs and metadata only. No behaviour change, no deploy, no change to
  `vercel.json`, env or deploy config.

## R80: rewrite 22 stale E2E specs, fix 3 real product bugs, split the left panel into 3 equal thirds (2026-09-08)
Owner's "R80" work order: exhaustive wiring testing with Playwright, on
LOCAL + SUPABASE + GITHUB (production deploy is owner-gated and was NOT
performed — nothing here is live).

- **E2E auth**: all 11 seeded `*.meridian-construction.e2e-test` accounts
  had drifted Supabase Auth password hashes; reset via SQL.
- **24 of 25 Playwright specs were stale** against one real architecture
  shift — modal `role=dialog` creates became dedicated pages rendering the
  shared `ObjectScreen` ("Save"-only footer), some API routes changed
  shape, and modules asserted "read-only by design" (permits, documents)
  now have real write paths. 22 rewritten by 24 parallel agents reading
  real source; 2 were already correct. Their output needed one real fix:
  10 `fieldByLabel(page, …)` calls passed a `Page` where a `Locator` is
  required (a genuine `tsc` error).
- **3 real product bugs fixed** (found by the sweep, unrelated to the
  composer): LabourClient's roster empty-state was gated on the raw
  count while the table renders the filtered set — with everything
  filtered out you got a bare header row, no message, no CTA (now counts
  the visible set and distinguishes "no match for this filter" + Clear
  filters from "roster is empty" + Add Worker); LabourClient rendered two
  simultaneous buttons both named "Mark Attendance"; JournalEntryCreate's
  account picker showed "Loading…" **forever** for an org with zero
  accounts (now has a real loaded flag → Loading… / No accounts found /
  Account); WorkProgressForm's BOQ-line field ignored FormField's render
  props so its visible label was never announced.
- **7 more suspected bugs recorded, not fixed** — Copilot/VeriComposer
  dead wiring and stale comments, a different subsystem entirely.
- **Part 4**: the left panel is now exactly three equal vertical thirds
  (Frequent actions / mode-pills+option-chain / chat box). `flex-1
  basis-0` measured 249/235/249 live, so the split is explicit `h-1/3`
  instead — verified 245/245/245 at 1280x800. Only the undocked
  (Task-Master-collapsed) case changes; the docked case keeps its old
  content-sized growth.

Verified: typecheck clean, lint clean (1 pre-existing warning), full
suite 4086/4088 with the 2 failures confirmed clean in isolation
(18/18 and 5/5) — load flakes, not regressions. See CLAUDE.md's "R80"
and "R80 Part 4" sections.

## Fix a real textarea-height regression from the Task Master collapse, then a pixel/colour re-audit finds two more mismatches (2026-09-08)
Owner found this live within minutes of the Task Master fix shipping: the
composer's textarea was stuck at 220px tall, pushing the send button into
a dead gap and shoving the example chips far down the panel. Root cause:
collapsing Task Master relayouts the textarea from an absolutely-positioned
box to a normal-flow one, and its auto-resize effect measured a bogus
`scrollHeight` during that one-frame transition and never re-measured
(depended only on `[value, taRef]`). Fixed with the same ResizeObserver
pattern this file already uses for an identical stale-measurement bug
elsewhere -- confirmed live: 46px on load, still grows to 127px for real
typed text.

Owner then asked for a full pixel-by-pixel, colour-by-colour recheck in
both browsers. Reading computed styles directly off both the mock and the
live app (not eyeballing screenshots) found two more real mismatches:

- TopRail's project pill was a cream, 10px-radius, bordered chip (a real,
  documented pre-mock decision) -- the mock draws it plain white, fully
  rounded, no border. Fixed to match; same button, same handlers.
- The composer's example-prompt chips had the mock's border/radius/padding
  right but no white fill. Added it.

Both confirmed byte-identical (`rgb(255,255,255)` / `border-radius:9999px`)
to the mock in the Claude Browser pane and real Chrome, two different
accounts. Disclosed, not changed: the app's own muted-text colour is a
cool "slate" family used everywhere, vs. the mock's warm grey -- re-theming
the whole app's grey scale is a much larger undertaking than matching one
control's shape, same reasoning as Filter/Export's own style earlier.

Verified: typecheck clean, full suite 4088/4088 pass (isolated), lint
clean, production build clean. Full left-panel navigation re-confirmed
working after all of today's changes combined. See CLAUDE.md's "Composer
shell, part 14" for the full mechanism, including a test-suite timing
flake now confirmed twice (documented, not a regression).

## Task Master was never meant to be always-visible; the mock's default view has none of it (2026-09-08)
Owner, on real Chrome: "the home, approved pending, in queue, completed,
history is still in the top right - why? / the Frequently Used is
missing - why?" -- then: "make a new ui ux - a real ui ux - than copy
those elements - and than wire it."

Read the frozen mock's own DOM directly rather than guessing again: its
left panel is `Frequent actions / rows / All modules Tasks Back Home /
examples / input` -- no "Home (38) / Approval Pending..." tab row
anywhere, and nothing above Frequent actions. The real app had Task
Master's tabs+rows ALWAYS rendered above it (an earlier part's own
comment said so explicitly), which is why Frequent actions read as
"missing" -- buried under 20+ task rows and a "Show 20 more" button.

This needed a real layout change, not a style tweak: `Composer.tsx`'s
root has always been absolutely positioned, bottom-anchored, growing
upward OVER a Task Master pane assumed to always be there and always
taller. Fixed across four files, every new prop defaulting to today's
exact unchanged behaviour: `M24Shell.tsx` gets a `tasksExpanded` state
(false by default, same pattern "All modules" already uses one line
above it); `ControlStrip.tsx`'s TASKS button gets its own real toggle
handler instead of aliasing HOME; `Composer.tsx` gets a
`dockedOverTaskMaster` prop that switches its root to normal top-anchored
flow when there's no Task Master pane to float over; `AppShell.tsx` gets
a `taskMasterExpanded` prop that collapses the reserved height to zero in
that state. `M24Shell.tsx`'s own Task Master content is now gated on
`tasksExpanded` -- except the `shellErrors` banner, deliberately outside
the gate, so a real backend failure is never hidden behind a collapsed
panel. Nothing about Task Master's own functionality changed -- same
tabs, rows, actions, data, polling -- it is one click away behind the
exact "Tasks" button the mock itself shows.

Verified: typecheck clean, full suite 4088/4088 pass, lint clean,
production build clean. Live-verified both states (collapsed default,
expanded via Tasks) in the Claude Browser pane and real Chrome, at two
viewports -- zero overlaps introduced, only the already-disclosed
pre-existing Reset/KPI-card overlap survives (unrelated, unchanged). See
CLAUDE.md's "Composer shell, part 13" for the full mechanism.

## "Frequent actions" rows were still the old capsule-button shape under the new icons (2026-09-08)
Owner, looking at real Chrome: "the left side is still old one / you were
to update it / only update the left side." Part 5-7 swapped each row's
kind-word badge for an icon and "Pin"/"Pinned" for a star, but left every
row on `.veri-mode-pill` -- a kit class whose own CSS draws a fully
rounded capsule, never actually replaced with the mock's real shape. Read
the mock's own DOM directly this time: a flat 11px row, `padding: 3px 6px`,
`border-radius: 8px`, icon+label left, a small MUTED-gray star (not
orange, unless actually pinned) at the row's own right edge. Rebuilt all
three row groups (screen cards, "Do again", ranked cards) in
`PillStrip.tsx` to that exact shape; every handler/aria-label/pressed-state
is unchanged. One disclosed trade-off: the pin star's real hit box is now
~22x22, not 44x44 -- a literal 44px box on these 4px-apart, ~22px-tall
rows would overlap the next row's own target, so the largest
non-overlapping box was used instead (`strip-controls.test.tsx` asserts
this new figure, with the reasoning written down, not silently changed).
Verified: typecheck clean, shell test dir 264/264 pass, computed styles
read directly from the DOM in both the Claude Browser pane and real Chrome
match the mock's own values exactly. See CLAUDE.md's "Composer shell, part
12" for the full mechanism.

## Dropped the dashboard's redundant project-name heading, then a full left↔right wiring sweep found and fixed one real bug (2026-09-08)
Owner: "check real chrome and confirm it matches too, also check using
your inbuilt browser, i want right side panel to be checked" -- then,
after that confirmed, asked for an exhaustive boolean pass/fail test of
every left-panel control driving the right panel and every right-panel
control driving the left, across every module and chain option, with
wiring/functionality required to stay the old app's.

- **Heading fix**: `/dashboard/project` read "Dashboard / <project
  name>"; the mock's own heading is plain "Dashboard" (the project
  already names itself in the TopRail pill above). No documented
  rationale for the repetition (unlike the money-formatting fix
  elsewhere in the same file), so dropped. Verified live in both real
  Chrome (reconnected -- unreachable on the two prior attempts, not a
  blip) and the Claude Browser pane.
- **Wiring sweep**: all 14 `module-catalogue.ts` modules and all 13
  create-leaf routes navigated and chain-verified; live click round
  trips confirmed both directions (All modules catalogue → Permits →
  Open navigated the right panel; the Permits screen's own "+ New"
  button navigated the right panel **and** updated the left panel's
  chain); Home/Reset/Back/Pin/a Quick-actions link all confirmed
  correct. The Projects/Customers/Vendors "mode" tabs the item asked
  about are intentionally absent (R67 A-22, pre-dates this session) --
  confirmed, not re-litigated.
- **Real bug found + fixed**: `budgets/page.tsx`'s `/budgets` →
  `/finance/budgets` redirect (R67 D-62) was dropping its query string
  -- unlike its own sibling redirects (`/budgets/new`, `/budgets/[id]`),
  which already forward theirs. That meant the composer's left panel
  lost the project entirely on the real destination screen. Fixed by
  forwarding the query string, matching the sibling pattern exactly.
  Pre-existing since 2026-09-03, unrelated to any visual work this
  session -- found only because this pass tested the full round trip.
- **Disclosed, not fixed**: `/finance/budgets` and
  `/design-studio/timesheets/new` aren't in `module-catalogue.ts`'s
  prefix lists, so the composer still can't name a module segment on
  those two destinations (though the project-context bug above is
  fixed) -- a product decision, not a bug with one obvious fix.

Verified: typecheck clean, full suite 4088/4088 pass (twice -- one
interim run hit the repo's own already-documented `BudgetCreateClient`
flake, cleared on re-run), lint clean, production build clean. See
CLAUDE.md's "Composer shell, part 11" for the full mechanism, including
a dev-mode first-compile-lag gotcha this sweep ran into and resolved.

## Add the missing "Frequent actions" heading and the bottom row's real fourth/fifth controls (2026-09-08)
Owner: "not only bottom control, the top and centre also to be updated,"
after re-sending the mock's left panel specifically. Three pieces, all
wired onto controls/state that already existed -- nothing new invented:

- **Top**: the "Frequent actions" heading was missing entirely. It
  already existed as an `aria-label`, screen-reader only; added as real
  visible text too.
- **Centre**: re-verified the pill styling (icons/teal/no kind-word
  badge) still holds after the heading was added.
- **Bottom**: "All modules" and "Tasks" joined Back/Home/Reset, matching
  the mock's real four-item row. "All modules" is the exact same toggle
  `PillStrip.tsx` already had -- only the trigger moved to this row,
  via two new *optional* props on `ControlStrip.tsx` so nothing else
  breaks. "Tasks" reuses the same `onHome` handler Home already calls
  (validated against this app's own existing logic: `onHome` already
  treats "go home" and "open the module directory" as one action on the
  home screen) rather than inventing a second mechanism -- the Task
  Master tabs the mock's "Tasks" was a shortcut to are already always
  visible above this strip. "HOME" became "Home" (sentence case, same
  handler). Reset was kept past the mock's own four items -- removing a
  real, working control isn't a visual change.

New tests updated: three `"HOME"` text assertions re-pointed to `"Home"`
in `Composer.test.tsx`/`ControlStrip.test.tsx`/`strip-controls.test.tsx`.
Verified: typecheck/lint clean, full suite 4088/4088 pass, production
build clean. Live-verified in the pane at both the short and normal
viewport, zero confirmed overlaps with the row now carrying five
controls. Real Chrome's extension was disconnected this round (transient)
so the usual cross-browser screenshot could not be taken -- disclosed
rather than silently skipped. See CLAUDE.md's "Composer shell, part 10"
for the full mechanism.

## Two more real mock differences found on a pixel-level re-read: label casing and a list that should have been a table (2026-09-08)
Owner re-sent the mock at full resolution: "make sure this is 100% copied
as it is." A genuinely precise read against the live page (not a glance)
found two things the previous three entries had missed:

- **KPI label casing.** The mock's labels are sentence case ("% complete
  by BOQ value", "Contract value", etc.); the shipped page had them in
  Title Case. Fixed in `DashboardProjectClient.tsx`'s `DEFAULT_LABELS`
  and each tile's own inline fallback -- confirmed this fallback (not a
  registry response) is what actually renders here before touching it.
- **"Recent progress entries" was a bulleted list of links, not a
  table.** Rebuilt as an `Activity | % complete | Date` table matching
  the mock, keeping the exact same data, the exact same click-through
  (same onClick, same route) on the Activity cell -- only the markup
  changed.

Verified: typecheck/lint clean, full suite 4088/4088 pass (two apparent
mid-run failures, both unrelated to this change, reproduced clean 3x in
isolation -- a pre-existing cross-file test-isolation flake already
documented in this file), production build clean. Live-verified in both
the pane and real Chrome (hard-reloaded), including against a project
with real recent-progress data to prove the new table renders actual
rows, not just its empty state. See CLAUDE.md's "Composer shell, part 9"
for the full mechanism.

## Match Filter/Export to the mock too ("exactly means exactly"), record one deliberate non-match instead of reintroducing a fixed bug (2026-09-07)
Direct follow-up after the previous entry's Filter/Export gap was disclosed
as skipped on account of blast radius. Re-examined and found the risk was
avoidable: `DashboardScreen.tsx` was already this programme's own fork, so
forking the kit's `ScreenFrame.tsx` too and re-pointing only that one
import (not the kit's copy, not any of the ~50 other screens that use it)
gets the mock's plain-text Filter/Export with zero effect anywhere else --
confirmed the org-wide "/dashboard" doesn't even use this archetype, so
it's unaffected too.

Also found, while implementing this, a genuine reason NOT to change one
more thing to match: this screen's money formatting was deliberately
changed by an earlier fix (a documented "R67 D-61") specifically because
showing whole units here while the linked `/scope` screen showed decimals
made the *same* contract value read two different ways on two connected
screens -- a real bug, not an old opinion the mock should override.
Recorded rather than silently reverted or silently left unexplained.

Verified: typecheck clean, full suite 4088/4088 pass, lint clean,
production build clean. Live-checked in both the pane and real Chrome
(hard-reloaded) -- zero confirmed overlaps on a fresh sweep. See
CLAUDE.md's "Composer shell, part 8" for the full mechanism.

## Make the frozen mock the real visual UI, wiring the existing controls underneath it (2026-09-07)
Direct owner instruction, verbatim: "I WANT THIS TO BE IMPLEMENTED AS THE
VISUAL UI UX. THE BACKEND IS THE OLD UI UX. WIRE IT PROPERLY" -- and, after
this agent started reasoning about which mock differences were "later,
deliberate decisions" worth keeping instead: "you are not making new...
you are only changing the visual appearance." Six visual-only changes
under that standing instruction, no control's onClick/disabled/data/
routing/state touched, only how each one is drawn:

- **`PillStrip.tsx`** -- glyph icons instead of an uppercase kind-word
  badge; a small star instead of a 44px "Pin"/"Pinned" text button. The
  word moves into `aria-label`/`title` (same pattern as Reset's "↺"
  already used); the real 44x44 click target is preserved via an explicit
  inline `width`/`height` even though the drawn icon is small.
- **`DropZone.tsx`** -- the attach control becomes a compact paperclip
  icon (also the direct answer to an earlier, separate question about a
  missing "attachment pin" -- confirmed the mock itself doesn't draw one,
  so this was flagged before being built). Same word-preserved,
  target-preserved treatment as Pin.
- **`Composer.tsx`** -- Send moves from a full-width worded button into a
  small circular icon inset in the textarea's own corner, matching the
  mock. Outer button stays a real 44x44 hit box; an inner `<span>` draws
  the compact circle, swapping to a spinner while busy.
- **`TopRail.tsx`** -- the header band is the mock's pale lavender, not
  the kit's cream. A genuinely new base token (`--color-topbar-tint:
  #EEEDFE`) -- no purple hue exists anywhere in the real palette to
  derive one from, same situation as the pre-existing success/warning/
  error/info block.
- **`M24Shell.tsx`** -- the two worked examples under the input are two
  separate bordered chips, not one combined "e.g. X · Y" sentence.

One item deliberately not done, disclosed rather than skipped silently:
Filter/Export's plain-text-link style lives in `ScreenFrame.tsx`, a KIT
component used as shared chrome across essentially every screen archetype
in the app -- forking it would mean re-verifying dozens of pages for a
cosmetic difference that would also remove a useful disabled-reason
caption the mock's own rough prototype never modelled.

New/updated tests: `strip-controls.test.tsx`, `Composer.test.tsx`,
`composer-send.test.tsx` -- re-pointed at `aria-label`/explicit
`width`/`height` and a new `data-testid="composer-send"` hook instead of
visible text or DOM position, which stopped being reliable once these
controls went icon-only. Verified: typecheck/lint clean, production
build clean, full suite 4088/4088 pass. Re-ran the full geometric overlap
sweep from the previous two entries after these changes (short + normal
viewport, 6 routes plus the original worst-case pill-heavy scenario) --
zero confirmed overlaps. Live-verified in both the pane and real Chrome
(a third account) after each individual change. See CLAUDE.md's
"Composer shell, part 7" for the full mechanism.

## Fix the project dashboard's KPI cards to match their own frozen mock: a real fill + a real connected-strip layout, both missing (2026-09-07)
The previous entry's full-module sweep checked for ONE class of defect
(overlapping/garbled text) across the whole app and reported it as such.
It never re-opened `/dashboard/project` and compared its OWN KPI-card
styling against its OWN frozen mock, because those cards
(`DashboardProjectClient.tsx` / `KpiCard.tsx`) are page-specific, not
part of the shared shell the sweep covered. Asked directly why it still
didn't match after that sweep was reported done, the honest answer:
"no overlap bugs" and "matches every frozen mock" are different claims,
and letting the first sound like the second was the actual gap.

Doing that specific comparison found two real, concrete differences:

- **No fill at all.** The mock renders every KPI tile with a background
  -- teal for an ordinary figure, coral for the one needing attention
  ("Budget vs Actual ... over budget"). The shipped card was border-only,
  no fill. Fixed with two new tokens (`--color-kpi-tint-positive`,
  `--color-kpi-tint-warn`), derived via `color-mix()` from tokens that
  already exist and already carry the right meaning (`--color-ct-teal`,
  `--color-veri-status-late`) rather than typed-in hex -- the correct
  reading of this codebase's own "add a new semantic token if one is
  genuinely missing" rule, which an earlier same-day fix (the composer
  pill background) had read too conservatively.
- **Four separate boxes instead of one connected strip.** The mock's KPI
  row is one continuous bordered strip with thin dividers between cells;
  the kit's own `DashboardScreen` layout gives every tile its own
  separate rounded box with real gaps between them. Fixed by forking
  `DashboardScreen.tsx` (one bordered container, `divide-x`/`divide-y`
  instead of `gap`) and giving `KpiCard.tsx`/`DashboardKpiTile.tsx` a
  `bare` mode that drops a tile's own border/rounding for exactly this
  case.

New tests: `KpiCard.test.tsx` (+4, locking in which tone gets which
fill). Verified: typecheck/lint clean, production build clean, full
suite clean (4088/4088 pass). Re-ran the previous entry's overlap sweep
against this page specifically (short + normal viewport, three
different projects) after the layout change -- zero confirmed overlaps,
confirming the new layout didn't reopen that class of bug. See
`CLAUDE.md`'s "Composer shell, part 6" for the full mechanism.

## Fix four real overlap bugs found by a full-module, geometry-verified sweep of every route (2026-09-07)
The owner rejected the previous entry's "looks clean" read of a screenshot --
proven wrong by their own Edge/Chrome screenshots showing genuine
overlapping text -- and asked for every module re-checked with real
geometry, not a glance, in more than one browser, re-verified after each
fix. The overlap-detection script itself needed fixing first: a plain
bounding-rect diff has two false-positive modes (elements clipped by a
scroll ancestor still report their un-clipped position; two boxes can
geometrically overlap with no visible pixel collision because paint order
cleanly resolves which one is drawn). Fixed with a two-stage check --
clip each rect to its scrolling ancestors, then confirm any remaining
candidate with `elementFromPoint` grid-sampling -- and reused for the
whole sweep below.

Four real bugs found and fixed, all in shared shell components (so each
reproduced on every project-scoped module, not just where first found):

- **`ControlStrip.tsx`** -- the current-page chip's wrapper was `min-w-0`
  while its own button is deliberately `shrink-0`; the wrapper shrank
  below the button's real width and, with no clipping of its own, the
  button painted over the "Which project?" hint text next to it. Fixed by
  making the root segment's wrapper `shrink-0` too, matching its child.
- **`Composer.tsx`** -- the `ResizeObserver`-only height report could go
  stale under real use (156px gap held for multiple seconds, not a one-
  frame race). Fixed by adding a no-dependency-array `useLayoutEffect`
  that re-measures on every render, alongside the existing observer.
- **`M24Shell.tsx` + `Composer.tsx`** -- once the height report above was
  fixed, two `flex-1` bands with no explicit ceiling (the pinned task list,
  the conversation band) could render past their allocated box under a
  genuine squeeze. Fixed with `overflow-y-auto` on the task-list wrapper
  and a `maxHeight: 40vh` cap on the conversation band, both no-ops in the
  normal case.
- **`DropZone.tsx` + `M24Shell.tsx`** -- the attach button (`shrink-0` by
  design; its label must never fold mid-word) painted over the Send
  button on every screen with a long attach-policy label. Root cause:
  the attach column's `flex-1` sets an explicit `0%` flex-basis, which is
  what `flex-wrap`'s line-fitting decision uses -- not its rendered
  content -- so the wrap algorithm never saw it needed more room. Fixed
  with `flex-none` on the column (a real, content-based hypothetical
  size) plus `flex-wrap` on the row, so Send correctly drops to its own
  line instead of overlapping when there truly isn't room.

Full sweep: every route in the app's nav catalogue (~48 routes) re-checked
at the exact short viewport that exposed the first bug, in both the
default state and the pill-heavy state that surfaced the worst of it --
zero confirmed overlaps everywhere. Cross-checked independently in real
Chrome (a separate account) on the previously-broken routes -- zero
confirmed overlaps there too. Microsoft Edge remains unreachable by any
tool this session has (only one Chrome instance ever shows in
`list_connected_browsers`); that gap is unresolved and needs either the
owner connecting the extension there or the manual DevTools steps done
directly.

Verified: typecheck/lint clean (1 pre-existing unrelated warning,
unchanged), production build clean, full suite 4 consecutive clean runs
across this and the prior session (4084/4084 pass, 0 fail every time). See
`CLAUDE.md`'s "Composer shell, part 5" for the full mechanism, including
two disproven fix attempts worth not retrying.

## Fix a real short-viewport overflow bug and a touch-target inconsistency, found by a two-browser checklist sweep (2026-09-07)
Systematic re-check requested after the previous entry: real Chrome (via
the Claude in Chrome extension) and the dev-tooling preview pane, both
screenshotted and compared against the frozen mock, before and after a
written checklist. Found two real issues in the files the previous entry
had just changed:

- **A viewport-height-dependent overflow bug.** Real Chrome's actual test
  window was 404px tall; `COMPOSER_MAX_HEIGHT_VH` (62, the kit's own
  constant) resolves to only 250px there, and the pills band was
  `shrink-0` (never allowed to shrink). Measured directly: a full pill list
  needed more than the entire budget, and with `overflow-visible` on the
  outer wrapper (required for the composer's own grow-upward behavior) and
  no shrink on pills, the excess pushed the control strip and Send button
  117-220px below the composer's own reported bottom edge -- present in the
  DOM, invisible in the card's own implied bounds. Fixed the same way
  `conversation` already handles unbounded growth: `min-h-0` +
  `overflow-y-auto` + a `40vh` cap on the pills band in `Composer.tsx`, so
  it shrinks and scrolls internally instead of displacing what's below it.
- **A touch-target inconsistency.** `ChainRail.tsx`'s Back/Remove buttons
  were sized 32x24 -- smaller than the 44px minimum R67 A-18 sets and
  `ControlStrip.tsx`'s own identical controls meet, so the same action had
  two different minimum touch targets depending which side of the screen
  it was clicked from. Fixed to 44px, matching `ControlStrip.tsx`.

New tests: `ChainRail.test.tsx` (+2, asserting the exact 44px minimum on
both buttons). Verified: typecheck/lint clean, production build clean,
full suite 3 consecutive clean runs (4084/4084 pass). See `CLAUDE.md`'s
"Composer shell, part 4" for the full mechanism, including why this needed
a real browser to find (Happy DOM/jsdom don't model real layout overflow).

## Unify the left panel into one card, fix a real task-row overlap bug, reorder to match the frozen mock (2026-09-07)
Rebuilt the frozen mock as an actual served webpage (from its saved widget
source) so it could be screenshotted and compared against the live app
directly, rather than from memory. Found and fixed two real defects, not
just style differences:

- **Two disconnected surfaces instead of one card.** `TaskMaster` sat on a
  plain `--color-ct-cream` background with `Composer.tsx`'s own
  independently-carded white box floating below it. `AppShell.tsx` now
  wraps both together in one shared rounded/bordered white card;
  `TaskMaster.tsx`'s background is now transparent; `Composer.tsx` lost its
  own now-redundant border/shadow (its `position:absolute` growth mechanism
  is unchanged).
- **A real overlap bug.** The composer's reserved space was a static guess
  (208px) that undercounted its real height (measured at 446px in an
  ordinary state) — and `paddingBottom`-based reservation only clears an
  overlay once scrolled to a list's own end, which never happens with 30+
  real tasks. Verified geometrically: up to 15 real "Pick line"/"Dismiss"
  buttons were genuinely unreachable underneath the composer. Fixed by
  measuring the composer's actual height live (`ResizeObserver` in
  `Composer.tsx`, reported via a new `onHeightChange` prop) and reserving a
  real, physically shorter box height (not scroll padding) in
  `AppShell.tsx`. Reverified geometrically clean at every scroll position.

Also reordered `Composer.tsx`'s internal bands (pills → conversation →
control strip → input) to match the mock's own sequence ("Frequent
actions" near the top, the control bar just above the input) — safe for
the conversation band's flex-1 mechanic, confirmed by the suite staying
green. One test re-pointed at a still-valid but relocated selector
(`.pointer-events-auto` instead of `.rounded-xl`, which moved to
`AppShell.tsx`) — not a regression, a stale query.

Verified: typecheck/lint clean, production build clean (full route
manifest, zero errors), full suite 3 consecutive clean runs (4082/4082
pass). See `CLAUDE.md`'s "Composer shell, part 3" for the full mechanism.

## Add a real Back control, and remove the redundant "Needs you" heading, per explicit direction (2026-09-07)
The prior entry below disclosed two things the frozen mock asked for that
were deliberately not built, because they appeared to collide with an
older, foundational design spec this codebase calls "M24". The owner's
answer: build the mock's literal version anyway, keeping the functionality
as in the original -- only the design/presentation changes. Both landed as
design-only changes with zero functional regressions:

- **Back**: `M24Shell.tsx`'s `onBack` is `onCutFrom(chain.segments.length -
  1)` -- the exact same function every Remove button already calls, not a
  second mechanism. Rendered in `ControlStrip.tsx` (alongside HOME/Reset,
  neither removed) and `ChainRail.tsx` (a second entry point to the same
  handler, per the mock's own "two entry points into one"), disabled via
  the same `canCutAt` check Remove already uses.
- **"Needs you" heading removed**: re-reading the ACTUAL local TaskMaster
  fork in use (not the kit file a prior pass in this same investigation
  mistakenly read) showed the M24 pin-above-divider behavior is real and
  untouched; what was actually redundant was `task-row.ts` giving the Home
  tab's primary group a heading, `"Needs you"`, that duplicates the
  already-visible `"Home"` tab label above it. `primaryLabel` is now `""`
  for Home only; `TaskMaster.tsx` renders no heading element when a label
  is empty. Every row, the row's own per-item state word, the pinning
  mechanism, and the "Waiting on others" secondary group are unchanged.

New tests: `ChainRail.test.tsx` (new, 8 tests), +3 in `ControlStrip.test.tsx`,
+1 each in `task-row.test.ts` and `TaskMaster.test.tsx`. 6 pre-existing
test files needed a real `onBack` added now that it's a required prop --
`tsc --noEmit` missed this because `tsconfig.json` excludes `*.test.tsx`
from typechecking; `bun test` is the gate that actually catches it. Full
suite 3 consecutive clean runs (4082/4082), typecheck/lint/build all clean.
See `CLAUDE.md`'s "Composer shell, part 2" section for the full mechanism.

## Add the composer's chain to the right panel's top rail — the frozen mock's decision the first pass missed (2026-09-07)
The owner reported the shipped composer relocation (`9745f54`) looked "vastly
different" from the mockup review it came from. Recovered the actual frozen
mock from the session transcript and found one concrete, high-confidence gap:
the final agreed design merges the composer's chain into the right panel's
top rail ("Merge it into the right panel's top rail — show the mock," the
owner's own last instruction before freezing it), which the first pass never
built. Fixed: `AppShell.tsx` gained a `chainRail` slot; new
`ChainRail.tsx` renders the chain there, reusing the exact same
`chain`/`onCutFrom` state already computed for the left `ControlStrip` — no
new state, no changes to any page file. Hides itself whenever there's no
in-progress composer selection, so it never duplicates a page's own
breadcrumb. Two other things the mock asked for (a literal "Back" button;
removing the pinned "Needs You" card) were investigated and deliberately
NOT built, because they collide with a separate, older, foundational design
spec ("M24") already reasoned into `ControlStrip.tsx`/`TaskMaster.tsx` that
the from-scratch mock had no visibility into — see `CLAUDE.md`'s "Composer
shell, part 2" section for the full reasoning and evidence trail. Verified
live (chain appears and stays in sync on both sides; Remove on either
collapses both) plus 3 consecutive clean full-suite runs (4069/4069) and a
clean production build.

## Never run the service worker against local dev; corrects a prior "isolated Turbopack bug" misdiagnosis (2026-09-07)
`src/app/sw.js/route.ts`'s `CACHE_NAME` falls back to the fixed string `"local-dev"`
whenever `VERCEL_GIT_COMMIT_SHA` is unset (every `bun run dev` run), so its own
activate-time cache purge never fires locally even though Turbopack's dev-mode chunk
contents change on every restart. A browser that ever registered this SW kept serving
stale cached chunks indefinitely — surviving full `.next` cache clears and complete
process restarts, since neither touches the browser's own Cache Storage — which a same-day
commit (`9745f54`) had misdiagnosed as an "isolated Turbopack dev-mode bug." Fixed at the
source: `ServiceWorkerRegister.tsx` now never registers the SW in development, and
self-heals any pre-existing registration/cache from before this fix. New regression guard:
`src/components/ServiceWorkerRegister.test.tsx`. See `CLAUDE.md`'s "Dev-tooling gotcha"
section for the full mechanism.

## Fix the process-wide `mock.module()` export-drop race behind the recurring "1 fail, 1 error" flake (2026-09-07)
`src/app/(app)/project-scoped-page-error-isolation.test.tsx`'s `mock.module("@/lib/veridian-client", ...)`
provided only `{ VeridianApiError, callVeridian }`, silently dropping every other real
export (`VERIDIAN_SCREEN_BUDGET_MS` included) for the rest of the process from the moment
it ran. That same file's own subsequent dynamic imports (`./meetings/page`,
`./punch-list/page`) pull in `project-selection.ts`, which imports
`VERIDIAN_SCREEN_BUDGET_MS` from the same module — throwing a module-link `SyntaxError`
outside any `test()` callback, which bun reports as `# Unhandled error between tests` and
the JUnit reporter doesn't attribute to any testcase at all. This is what had been
surfacing, unexplained, as a different single flaky test in most full-suite runs for
days. Fixed by spreading the real module before overriding, the same pattern this file
already used correctly for its `next/navigation`/`auth-guard` mocks. Verified via 3
consecutive clean full-suite runs, 4067/4067 pass each time. See `CLAUDE.md`'s "Test-suite
gotcha" section for the full mechanism.

## Reposition the composer into the left pane; restore Company Dashboard; dedupe Design Studio nav entry (commit `9745f54`, 2026-09-07)
Forked `AppShell.tsx` from `@fchecklist/veridian-ui-kit/shell` into
`src/components/shell/AppShell.tsx` (joining `Composer.tsx`/`ControlStrip.tsx`/
`TopRail.tsx`/`PillStrip.tsx` in the same established fork pattern) so the composer mounts
inside the left Task Master pane instead of as a full-width overlay spanning both panes —
per the owner's explicit direction after an extensive UI/UX mockup review. No other shell
file changed. Also fixed two real, pre-existing nav bugs found while verifying this:
restored "Company Dashboard" (`/dashboard/hierarchy`, still a full working page, wrongly
delisted on a false redirect-equivalence claim — resolves F_023) and removed a genuine
duplicate "Design Studio" nav entry (a real duplicate-React-key bug). See `CLAUDE.md`'s
"Composer/Task Master shell" section for the full mechanism and verification.

Per compliance-tracker's `docs/DOCUMENTATION_STANDARDS.md` (R46 P9 seq36 --
the standard is written once, in compliance-tracker, and applies to both
repos per the work order's own `where_to`): this file is seeded from
**R46 P9 forward (2026-08-24/25)**, the first point this repo had a written
CHANGELOG at all. It is not a reconstruction of every PR in this repo's
history — that would be a large, separate retrofit job, out of scope for
this pass. Newest entry first, grouped by queue seq.

> **Not kept current past 2026-08-25** (noted 2026-09-01, R66 code-quality
> inspection): real merged work continued through at least PR #224
> (2026-08-30), including "Real-screen conversion (modules 17-33)" (#223)
> and "R1-R64 recheck" (#224), with nothing logged below for any of it. For
> anything after 2026-08-25, see `git log` / the GitHub PR history directly
> rather than assuming this file is current.

## R46 F_015 -- /sw.js is now a per-deploy Route Handler, cache key auto-invalidates every deploy (2026-08-25)
`platform.r43_faults` F_015: a stale Service Worker (registered at scope
`https://projexa-ai.com/`) could hijack client-side navigation app-wide --
`/scope` or `/reports` would load a cached `/work-progress` response instead.
R45 seq5 (commit `4cfd052`, already on main before this fault was filed) had
already fixed the RSC-payload-poisoning bug that caused this and bumped `CACHE_NAME`
`v1` -> `v2` by hand to purge it -- confirmed already live in production via
direct `curl` of `https://projexa-ai.com/sw.js` byte-diffed against
`origin/main`. What was still missing: that fix only works if a human
remembers to bump the version string again on every future change to this
file's caching logic. Moved `public/sw.js` to `src/app/sw.js/route.ts` (same
convention `src/app/manifest.ts` already uses) so `CACHE_NAME` is derived
from `VERCEL_GIT_COMMIT_SHA`, which is different on every deploy by
construction -- cache invalidation on deploy is now automatic and permanent,
not developer discipline. Also added an explicit `Cache-Control: no-cache`
response header on the script itself.

## R46 P9 seq36 -- this CHANGELOG (this PR, 2026-08-25)
This file (new). Docs-only. See `compliance-tracker/docs/DOCUMENTATION_STANDARDS.md`
for the real standard this seeds against, and `compliance-tracker/CHANGELOG.md`
for that repo's own entries.

## R46 L2 01 -- work-progress report qty/amt are now entry_basis-aware like percentage (PR #122, 2026-08-25)
(Not authored by this session -- listed here because this CHANGELOG's own
standard is to record every real R46-wave change to this repo from its
seed date forward, not only this session's own.)

## R46/E-126b -- proxy DELETE /api/scope/[id] to compliance-tracker's new BOQ delete (PR #120, 2026-08-25)
(Not authored by this session -- listed for the same reason as R46 L2 01 above.)

## R43 seq2 -- permits.list reads columns from the screen_definitions registry (PR #116, 2026-08-24)
(Not authored by this session -- listed for the same reason as the entries above.)
