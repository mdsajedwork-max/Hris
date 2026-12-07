## Why

The employee-facing Self Exit module was built on a simplified 6-stage model and a 4-step form that predate the approved FRD (`NC/FRD/HR/OFB/001`, "Employee Resignation, Offboarding & Final Settlement"). The FRD is now the direction for the project. It differs from what is built in ways that change what an employee does and sees: notice period comes from rules (not typed), handover and the clearance form happen **after** HR acceptance (not at submission), clearance has more departments and statuses (Legal, director withdrawal, "cleared with dues", rejected), settlement follows structured heads and CR formulas, and SLAs run from the last working day. This change brings the **employee's self-exit experience only** in line with the FRD. Other roles (HR, Supervisor, clearing departments, F&A, IAC, GCPO) are deliberately deferred.

## What Changes

- **Stages**: replace the 6 simplified stages with 7 employee-facing stages that map to the FRD's 12 steps: Application, Routing (Dept Head / Sales Admin), HR acceptance, Exit tasks (exit interview + handover + departmental clearances, in parallel), Settlement (HR cross-check + Top Sheet), Approval (IAC, Head HR/CFO, GCPO), Payment; then a Closed state with release letter. Landing journey copy follows.
- **Resignation form (FR-RES)**: 4 steps become 3 — **You**, **Exit**, **Review and sign**. Handover leaves the form and becomes a post-acceptance task. Profile shows the full FRD master fields read-only. Signed resignation **letter attachment** is required. Employee can flag a profile correction to HR instead of silently confirming.
- **Notice period (FR-NTC)**: notice days become a read-only value from configurable rules by job type; the employee requests a last working day, sees required / served / shortfall days, and the estimated pro-rata shortfall. An LWD falling on a weekend or holiday is flagged with the previous-working-day attendance rule. HR decides the shortfall handling.
- **Route and category**: employee category moves from `factory/office/management` to FRD route **Corporate / Factory / Sales** plus a management-grade flag (Management and TSM+ need handover-takeover).
- **Exit tasks (FR-EXI, FR-CLR)**: new employee task board with three parallel tracks — Exit interview (read-only schedule/mode/completion), Handover & clearance form (employee completes within the last 3 working days: tasks, documents, credentials, successor acknowledgement, e-signature), and Departmental clearances. Clearance rows and statuses follow FRD: Supervisor, Head of Dept, Admin (asset register per item), Store, Canteen, AEFPS, IT, F&A (Salary, Advance, Loan, TA/DA, Others), Legal, director-withdrawal (when applicable), and for Sales RSM/ASM, Distributor, Sales Admin. Statuses: Cleared, Cleared with dues (amount + comment), Rejected (returned to employee). Sales officers upload the distributor clearance letter.
- **Settlement view (FR-SET, CR)**: employee-facing, read-only statement using FRD payable and deduction heads, CR-01 to CR-08 formulas (configurable PF/gratuity by job type and service years, CR-07 length of service), version and frozen calculation date once HR publishes, net rounded to whole Taka with amount in words, "Recoverable" state for negative net, payment type with masked bank details.
- **Approval and payment visibility (FR-APR)**: read-only chain in FRD order (HR Top Sheet, Billing, IAC, Head of IAC, Head HR + Head F&A/CFO, GCPO, F&A payment), return-with-reason shown as a hold, payment reference once paid.
- **Closure (FR-ARC)**: after payment the employee can download the clearance certificate and release letter and request an experience certificate.
- **Withdrawal (FR-RES-06, FR-RES-07)**: employee can withdraw only before HR acceptance; after acceptance they can only **request** withdrawal, which HR must approve. Only one active separation case per employee.
- **SLA and notices (FR-NTF)**: due dates per stage computed from the working-day calendar, anchored as the FRD says (employee tasks in the last 3 WD before LWD; clearances, settlement, payment from LWD). Employee sees reminder (one day before) and breach/escalation notices in an in-app notice list.
- **Layout**: tracker keeps the established hero + amber panel + stepper layout, adds the Exit-tasks board, a Settlement statement and a Closure panel, all in the existing design language (merged-border grids, status marks instead of pills, dot-matrix corners).
- **BREAKING (local mock data)**: `exitRequest` store shape and saved `localStorage` keys change (stage indexes, departments, handover moved). A versioned migration clears or upgrades old saved requests and drafts.
- **Config placeholders for open issues**: notice days per job type (O-1), PF/gratuity factors (O-3), approval order (O-4), Legal/director applicability (O-5), notice shortfall day basis (O-6) are config values flagged "pending confirmation", not hard-coded logic.

## Capabilities

### New Capabilities
- `self-exit-resignation`: Employee resignation submission — FRD profile fields, route/category, notice rules and LWD calculation, letter attachment, review/sign, one active case, withdrawal rules.
- `self-exit-exit-tasks`: Employee-side exit interview status, handover and clearance-form submission, departmental clearance board with FRD rows and statuses, asset return, Sales distributor clearance.
- `self-exit-settlement`: Employee view of the final settlement estimate and Top Sheet, calculation rules, versioning, recoverable case, approval and payment chain, closure documents.
- `self-exit-tracking`: Stage model, SLA due dates and anchors, notices and escalation, activity log, fix/return flow, comments, state-driven page and migration.

### Modified Capabilities
<!-- None: openspec/specs/ is empty. This change supersedes the unsynced deltas `resignation-form` and `exit-request-tracker` from the in-flight self-exit-resignation-form and self-exit-request-tracker changes; archive or sync those first or treat them as replaced. -->

## Impact

- `src/lib/data/exitRequest.svelte.ts` (stages, store shape, tasks, notices, migration), `resignationForm.ts` / `resignationForm.svelte.ts` (profile, route, notice rules, steps, validation, payout), `exitProcessContent.ts` (journey copy), `offboardingDates.ts` (reuse; add previous-working-day helper).
- New data modules: `selfExitConfig.ts` (notice rules, PF/gratuity, SLA table, clearance catalog per route), `selfExitSla.ts` (due-date planner), `settlementEstimate.ts` (CR formulas, amount in words).
- Components in `src/lib/components/self-exit/`: edit `StepYou`, `StepExit`, `StepReview`, `TrackerBody`, `TrackerHeroContent`, `Timeline`, `AttentionPanel`, `PayoutSection`, `SettlementSummary`, `ClearanceGrid`, `DevSimulator`; remove `StepHandover` from the form; add `ExitTasks`, `ExitInterviewCard`, `HandoverForm`, `ClearanceBoard`, `NoticeList`, `ApprovalChain`, `ClosurePanel`, `LetterUpload`.
- Routes: `self-exit-process/+page.svelte`, `apply/+page.svelte` (3-step form).
- `src/lib/components/ui`: possibly one new `FileInput` primitive.
- Out of scope: HR, Supervisor, Dept clearance, F&A, IAC, GCPO screens; HR-initiated exits (death, dismissal, termination, retirement); reports, DoA admin, backend/integrations. No new dependencies; data stays mock/local.
