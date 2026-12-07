## Context

Employee self-exit lives under `src/routes/offboarding-management/self-exit-process/` (overview, `apply` form, tracker via `Tracker*.svelte`). State is a rune store (`exitRequest.svelte.ts`) persisted to `localStorage` (`self-exit-request-v1`), the form is another store (`resignationForm.svelte.ts`, draft `self-exit-draft-v1`), and a dev simulator stands in for reviewers. Today: 6 stages, a 4-step form that includes handover, `category` of factory/office/management, notice days typed by the employee, payout computed in `resignationForm.ts`. The admin-side SOP model (`offboardingSteps.ts`, 10 steps, `DeptId` list, `clearanceDue`) is separate and not touched here. See proposal.md for motivation; the FRD (`FRD_Employee_Resignation_Offboarding_Final_Settlement.md`) is the source of truth for behavior.

## Goals / Non-Goals

**Goals:**
- Employee experience matches the FRD flow (steps 1 to 12), notice rules, clearance catalog, calculation rules, SLA anchors, withdrawal rules.
- All FRD open-issue values (O-1, O-3, O-4, O-5, O-6) live in config, so confirming them is a data edit.
- Pure, testable data modules (SLA planner, estimate, notice) separate from Svelte components.
- Same look as the offboarding module; no new design language.

**Non-Goals:**
- Any HR / supervisor / department / F&A / IAC / GCPO screens, DoA admin, reports.
- HR-initiated exits (death, dismissal, termination, retirement): employee view is resignation only.
- Backend, auth, integrations; changing the admin-side `offboarding*.ts` model (a shared source of truth is a later change).

## Decisions

### D1. Seven employee stages mapped to FRD steps
```
 FRD step   1        2         3          4,5,6,7                   8          9,10        11 (+12)
 Stage   Application Routing  HR accept  Exit tasks (parallel)   Settlement  Approval    Payment -> Closed
 Owner     You     DeptHead/  HR        You+HR+Departments         HR       IAC/HoHR/    F&A      HR
                  SalesAdmin                                                CFO/GCPO
```
`STAGES` stays the single source for the stepper, hero copy and simulator, each with `sop: FRDStep[]`, `sla` rule id and `owner`. Alternative: keep 6 stages and hide detail inside them. Rejected: handover/clearance are now employee-actionable and parallel, so they need their own stage; Approval chain is a visible FRD requirement.

### D2. Handover leaves the form and becomes a task
The FRD puts handover and clearance-form submission in the employee's last 3 WD after acceptance, so asking for it at submission contradicts it and forces fake data. The form becomes You, Exit, Review. The handover fields (existing `StepHandover` content per route) move to a `HandoverForm` task, draftable before the window and submittable inside it. Alternative: keep Handover in the form and also re-confirm later. Rejected: two sources of truth.

### D3. SLA anchors (resolves the clearance-timing conflict)
Follow the FRD/SOP 6.6: pre-LWD anchors for employee tasks, post-LWD anchors for everything else. One pure planner, `planSla(request, calendar)`, returns due dates by task id using `addWorkingDays`:
```
 submission --+3WD(Sales 4)--> routing due      acceptance +2WD ... HR accept due
 LWD-3WD ..... LWD            employee handover window
 LWD +2 Admin, +1 AEFPS, +1 IT, +3 SalesAdmin, +4 F&A dues
 settlement(HR) +5 after clearances complete
 IAC +3   |  Head HR/CFO/GCPO: none ("per DoA")  |  payment +3 after GCPO instruction
```
The admin module's `clearanceDue` (LWD-3 + slaDays) is left as is; the employee planner must not import it. Logged as a follow-up for the HR-side change. Alternative: reuse `clearanceDue`. Rejected: conflicts with FRD G9 and cl. 6.6.2.

### D4. Config over constants
`selfExitConfig.ts` holds: notice days by job type (O-1, placeholder 30/…, `pending: true`), PF/gratuity eligibility, min service years and factor by job type (O-3), basic ratio (CR-01), notice shortfall day basis (O-6), SLA table, clearance catalog per route (rows, owner, SLA, SLA anchor, mandatory flag), Legal/director applicability (O-5: Legal for all, director row only if `profile.nominatedDirector`), approval chain order (O-4). Every `pending` value renders a small "pending confirmation" note in the UI. Alternative: hard-code. Rejected: five open issues will change values.

### D5. Profile and route
Extend `EmployeeProfile` with unit, enroll, employeeCode, jobStation, mobile, email, jobType, joiningDate, grossSalary, managementGrade, nominatedDirector, bank (bankName, branch, accountNo or blank). `route` derived from jobStation (same regex idea as `routeFromJobstation` but re-declared locally to keep modules independent). `EmployeeCategory` (factory/office/management) is replaced by `route` plus `managementGrade`; handover block per route: Factory block, Corporate block (old "office"), management add-on (old "management" fields) when `managementGrade`.

### D6. Clearance data model
Replace `departments: {dept, status}[]` with `clearances: ClearanceTask[]`:
`{ id, dept, owner, status: waiting|progress|cleared|dues|rejected, duesAmount?, comment?, receivedAt?, releasedAt?, dueAt, mandatory, assets?: AssetItem[], reason? }`.
`rejected` raises an attention item and an employee action (`resolveClearance(id, note)`). `dues` amounts sum into estimate deduction heads (canteen, AEFPS, asset damage, advance, loan, other, mapped by `dept`). Exit interview is a separate `exitInterview: { status, date?, mode? }`. Settlement gate = every mandatory clearance in (`cleared`|`dues`) and exit interview done (or Head HR exception flag).

### D7. Request shape and stage progression
Add to `ExitRequest`: `route`, `dataVersion: 2`, `letter: { name, size }`, `correction?`, `withdrawal?: { state: 'pending'|'approved'|'rejected', reason, at }`, `accepted?: { at, lwd, noticeRequired, noticeServed, shortfall, decision }`, `handover: { draft, submittedAt?, successorAck?, signedAt? }`, `clearances`, `exitInterview`, `topSheet?: { version, calculatedOn, reference, lines, net, reasons[] }[]`, `approvals: ApprovalStep[]`, `payment?`, `notices: Notice[]`, `closure?: { releaseAt, certificateRequested }`. Progression remains method-based (`advance`, `back`, `returnForFix`, …) plus new simulator-only methods (`accept`, `setClearance`, `reject`, `publishTopSheet`, `holdApproval`, `pay`, `close`). Store methods are the only mutation path so a backend can replace them.

### D8. Settlement estimate module
`settlementEstimate.ts` exposes pure functions: `computeEstimate(profile, request, config)` returning heads, totals, net (rounded), `recoverable`, `lengthOfService(join, lwd)` (inclusive +1), `noticeShortfall(...)`, `amountInWords(n)` (Taka, lakh/crore grouping). `PayoutSection`/`SettlementSummary` consume it. A published `topSheet` snapshot takes precedence over the live estimate and is never recomputed from today's date (FR-SET-07).

### D9. Notices and escalation
`buildNotices(request, today)` is pure and derives reminder (due tomorrow, employee-owned) and breach notices (overdue; level 1 Dept Head after 1 WD overdue, 2 Head of HR after 3, 3 GCPO after 5, thresholds in config, placeholder) from the SLA plan. Derived, not stored, so they never go stale; "read" state is a small stored set of notice keys. Alternative: store notices as events. Rejected: duplicates the plan and goes stale.

### D10. Letter attachment
New small `FileInput` primitive in `ui` (accessible, type and size validation, shows name and size, remove). Stores `{name, size, type}` only; the file itself is not persisted (mock). Same primitive is reused for the Sales distributor letter.

### D11. Withdrawal
`withdraw()` allowed only while `accepted` is unset; afterwards `requestWithdrawal(reason)` sets `withdrawal.state = 'pending'` and logs it; the simulator can approve (case closes as withdrawn) or reject.

### D12. Layout (existing design language, new sections only)
Hero (dot-matrix card, flood to green on payment stage) and left amber "Needs your attention" panel stay. The right column gains sections, ordered top to bottom:
```
+--------------------------------------------------------------+
| HERO  headline . reference . LWD . days to go . [action]     |
+----------------+---------------------------------------------+
| AMBER PANEL    | Stepper (7 stages + closed)                 |
|  Needs your    |   stage summary: owner | in stage | target  |
|  attention     |---------------------------------------------|
|  - fixes       | [Notices]  reminders / delay + escalation   |
|  - rejected    |---------------------------------------------|
|  - handover due| EXIT TASKS (stage 4+)                       |
|  - comments    |  +------------+------------+--------------+ |
|  - withdrawal  |  | Exit       | Handover & | Clearances   | |
|  - correction  |  | interview  | clearance  | (grid below) | |
|                |  | read-only  | form (act) |              | |
|                |  +------------+------------+--------------+ |
|                |  Clearance board: merged-border grid, mark   |
|                |  + status text + due; dues/reason inline     |
|                |  Assets (Admin) list, Distributor upload     |
|                |---------------------------------------------|
|                | SETTLEMENT (stage 5+): ring + ledger by head |
|                |  Estimate/Version N . words . Recoverable    |
|                |  Approval chain (vertical, status marks)     |
|                |  Payment details (masked bank / reference)   |
|                |---------------------------------------------|
|                | CLOSURE: certificates, experience request    |
|                | Comments . Activity . Withdraw / request     |
+----------------+---------------------------------------------+
```
Rules: merged-border grids (`gap-px` + `bg-border-default`), `StatusMark` (hollow, half, check) plus a new filled-warning mark for dues/rejected instead of pills, amber only for attention, DotRipple hero, tokens only (dark mode), `prefers-reduced-motion` respected, sections reveal by stage so the page is short early on. Form: same hero/Stepper/SummaryPanel layout with 3 steps; SummaryPanel shows notice, LWD, estimated net (reuses estimate), and the previous-working-day note. Overview journey cards: 7 + closed, copy from `STAGES`.

### D14. Code structure
Pure logic lives in `src/lib/data/self-exit/` with one concern per file (`types`, `config`, `profile`, `notice`, `sla`, `estimate`, `clearance`, `handover`, `stages`, `notices`, `summary`, `documents`, `format`, `storage`, `attachments`) and has no Svelte or browser dependency. State is two thin stores (`request.svelte.ts`, `form.svelte.ts`) plus `profile.svelte.ts`. Writes are plain functions over a request in `lifecycle/` (`core`, `exitTasks`, `settlement`, `conversation`, `simulate`) that take a `Ctx` (log and clock), so stores only wire them and persist. Components are grouped by area (`shared`, `form`, `tracker`, `tasks`, `settlement`); `shared` holds reusable pieces (`CellGrid`, `Section`, `DotField`, `StatusMark`, `AmberPanel`, `NetRing`, `LedgerList`). Handover fields and clearance rows are declarative catalogs rendered by generic components.

### D13. Migration
`dataVersion` on saved request and draft. On load: version missing or < 2 -> drop the old request/draft (mock data only) and log nothing to the user; a dev-only toast is unnecessary. Alternative: field-by-field upgrade. Rejected: the shape changes too much and data is mock.

## Risks / Trade-offs

- [FRD placeholders (notice days, PF/gratuity factors, shortfall day basis) are unconfirmed] -> config with `pending` flag and visible "pending confirmation" text; no silent numbers.
- [Moving handover out of the form changes an approved flow] -> recorded in D2; easy to revisit because the handover fields are one component.
- [Two SLA models until HR side is aligned] -> employee planner is self-contained; follow-up filed for admin side.
- [Larger tracker page] -> sections revealed by stage, long lists collapse, Activity keeps its "show earlier" fold.
- [Mock-only clearance rows for Sales/Director/Legal are never exercised in real data] -> simulator presets (Corporate, Factory, Sales, Management, Director) to demo each.
- [Appendices 9.2 to 9.7 are missing (O-2)] -> handover and clearance fields marked "assumed"; schema kept in one catalog file.
- [In-flight changes `self-exit-resignation-form` and `self-exit-request-tracker` have unsynced specs] -> this change supersedes them; archive them before or alongside.

## Migration Plan

1. Land data modules and the store behind the existing UI with `dataVersion` 2, then update components stage by stage. 2. Old local data is discarded on first load. 3. Rollback is a code revert; no persistent backend state.

## Open Questions

- Do Sales employees with a management grade need both the Sales distributor flow and the handover-takeover form? (Assumed yes; both apply.)
- Experience certificate request: single click now; an approval step can be added when HR screens exist.
