## Verification note

No test runner exists in the project. "Verify" below means `npm run check` passes with no new errors; for UI behavior the implementer reports what changed and asks the user to test it in the browser (do not self-test the UI). Pure data modules may be spot-checked by reasoning through the cases listed in the task.

## 1. Config and pure data modules

- [x] 1.1 Add `src/lib/data/selfExitConfig.ts`: notice days by job type, PF/gratuity eligibility/factors, basic ratio, shortfall day basis, SLA table with anchors, clearance catalog per route (Corporate, Factory, Sales) with Legal and director rows, approval chain order, escalation thresholds; every unconfirmed value carries `pending: true`. Verify `npm run check` passes and every FRD open issue O-1, O-3, O-4, O-5, O-6 has a config entry.
- [x] 1.2 Extend `offboardingDates.ts` with `previousWorkingDay(iso)` and `isOffDay(iso)` (reuse `isWorkingDay`). Verify a Friday and a listed holiday return the prior working day and `npm run check` passes.
- [x] 1.3 Add `src/lib/data/selfExitSla.ts` with `planSla(request)` returning due dates by task id using the D3 anchors (pre-LWD handover window start = LWD minus 3 WD; post-LWD Admin 2, AEFPS 1, IT 1, Sales Admin 3, F&A 4; HR 5, IAC 3, payment 3; DoA step has no date). Verify by working a sample LWD across a weekend and a holiday and `npm run check` passes.
- [x] 1.4 Add `src/lib/data/settlementEstimate.ts`: `lengthOfService` (inclusive +1), `noticeShortfall`, `computeEstimate` (heads, totals, rounded net, `recoverable`), `amountInWords` (Taka with lakh/crore). Verify against the FRD CR-01 to CR-08 with one worked example and a negative-net example, and `npm run check` passes.
- [x] 1.5 Add `src/lib/data/selfExitNotices.ts` with `buildNotices(request, today)` (reminder one day before employee tasks, breach and escalation level from config). Verify cases: due tomorrow, 1 WD overdue, 3 WD overdue, 5 WD overdue, and `npm run check` passes.

## 2. Profile, route and form store

- [x] 2.1 Extend `EmployeeProfile` and `MOCK_PROFILE` in `resignationForm.ts` (unit, enroll, employeeCode, jobStation, mobile, email, jobType, joiningDate, grossSalary, managementGrade, nominatedDirector, bank); derive `route`; replace `EmployeeCategory`/`CATEGORY_LABEL`/`APPROVALS` usages. Verify `npm run check` passes with no stale references to `factory | office | management` category.
- [x] 2.2 Rework `resignationForm.svelte.ts`: 3 steps (`STEP_LABELS`), notice from rules (read-only), requested LWD, `letter`, `correction`, validation per step, shortfall and off-day helpers, `dataVersion` draft handling. Verify `npm run check` passes and old drafts are discarded on load.
- [x] 2.3 Add `FileInput` to `src/lib/components/ui` (type/size validation, name and size display, remove, error text) and export it from `index.ts`. Verify `npm run check` passes and the component follows existing Input styling.

## 3. Form UI (apply page)

- [x] 3.1 Rewrite `StepYou.svelte`: full read-only master field grid, route shown as text, "Report a correction" with note, confirm checkbox. Verify `npm run check` passes and no field is an input.
- [x] 3.2 Rewrite `StepExit.svelte`: read-only notice rule, requested LWD input, required/served/shortfall block with estimated deduction and "HR decides" note, off-day previous-working-day notice, reason, comments, `FileInput` for the signed letter, "pending confirmation" mark where config is pending. Verify `npm run check` passes and each spec scenario in self-exit-resignation (full notice, shortfall, no rule, off-day, missing letter) has a visible state.
- [x] 3.3 Update `StepReview.svelte` (You + Exit summaries with edit links, letter name, sign and consent), `SummaryPanel.svelte` (notice, LWD, estimated net), and `apply/+page.svelte` (3 steps, copy, edit-mode steps). Remove `StepHandover` from the form. Verify `npm run check` passes and no import of `StepHandover` remains in the form.

## 4. Request store and stages

- [x] 4.1 Rework `STAGES` in `exitRequest.svelte.ts` to the 7 FRD-mapped stages plus Closed, with `sop` FRD step ids and SLA rule ids; update `DEPARTMENTS_STAGE`/`ACCOUNTS_STAGE` constants and the `success` derivation. Verify `npm run check` passes and every consumer compiles.
- [x] 4.2 Extend `ExitRequest` per design D7 (`route`, `dataVersion`, `letter`, `correction`, `withdrawal`, `accepted`, `handover`, `clearances`, `exitInterview`, `topSheet` versions, `approvals`, `payment`, `closure`, read-notice keys); add versioned load that discards older data. Verify `npm run check` passes and loading old data does not throw.
- [x] 4.3 Add store methods: `accept`, `saveHandoverDraft`, `submitHandover`, `ackSuccessor`, `setClearance`, `rejectClearance`, `resolveClearance`, `setExitInterview`, `uploadDistributorLetter`, `publishTopSheet`, `holdApproval`, `pay`, `close`, `requestWithdrawal`, `decideWithdrawal`, `flagCorrection`; keep `withdraw` only before acceptance; one-active-case guard in `create`. Verify `npm run check` passes and each method logs an activity event.
- [x] 4.4 Implement the clearance gate (`gateOpen`, `blockers`) and stage advance rules (Exit tasks to Settlement only when gate is open; Head HR exception flag). Verify by reasoning through: dues cleared, one rejected, exit interview pending, and `npm run check` passes.

## 5. Tracker UI

- [x] 5.1 Update `Tracker.svelte`, `TrackerBody.svelte`, `TrackerHeroContent.svelte`: 7-stage `Stepper`, stage summary with SLA target from `planSla`, headline copy per stage including Closed and withdrawal pending, green flood at Payment. Verify `npm run check` passes.
- [x] 5.2 Add `NoticeList.svelte` (reminders and breach/escalation from `buildNotices`) under the stage summary, in existing amber/muted styles. Verify `npm run check` passes.
- [x] 5.3 Add `ExitTasks.svelte` with `ExitInterviewCard.svelte` (read-only schedule, mode, blocker text), `HandoverForm.svelte` (window state, draft, route-specific blocks, handover-takeover for management, successor acknowledgement, sign and submit) and the three-track layout. Verify `npm run check` passes and window-closed vs open states are distinct.
- [x] 5.4 Replace `ClearanceGrid.svelte` with `ClearanceBoard.svelte`: merged-border grid driven by `clearances`, status marks (add a dues/rejected mark to `StatusMark`), due dates, dues and comments, rejected action, Admin asset list, IT damage value, Sales distributor upload. Verify `npm run check` passes and Legal, Director and Sales rows appear only per config.
- [x] 5.5 Rework `PayoutSection.svelte` and `SettlementSummary.svelte` to use `computeEstimate`: FRD heads, Estimate vs Version N with frozen date, length of service, amount in words, Recoverable state, masked bank and incomplete-bank notice, payment reference. Verify `npm run check` passes and the negative-net view hides payment.
- [x] 5.6 Add `ApprovalChain.svelte` (FRD order, state, due date, "per DoA", Held with HR with reason) and `ClosurePanel.svelte` (clearance certificate and release letter downloads as mock, experience certificate request, read-only). Verify `npm run check` passes.
- [x] 5.7 Update `AttentionPanel.svelte` (fixes, rejected clearances, handover due/overdue, unread comments, pending withdrawal, correction flag, visit Accounts) and the withdraw control (withdraw before acceptance, request withdrawal after). Verify `npm run check` passes and empty state still renders.
- [x] 5.8 Update `Timeline.svelte` event kinds (notice, clearance, settlement, payment) with matching icons and unread markers. Verify `npm run check` passes.

## 6. Overview, simulator and content

- [x] 6.1 Update `exitProcessContent.ts` and the overview page so the journey lists the 7 stages plus release letter with the same names and owners as the tracker; adjust "Good to know first" (notice rules, assets, dues, handover in last 3 days). Verify `npm run check` passes and copy matches `STAGES`.
- [x] 6.2 Rework `DevSimulator.svelte`: presets (Corporate, Factory, Sales, Management, Director), accept, clear/dues/reject per department, exit interview done, publish and republish top sheet, hold approval, pay, close, approve/reject withdrawal, time travel for SLA states. Verify `npm run check` passes and it is still hidden when `import.meta.env.DEV` is false.
- [x] 6.3 Update `+page.svelte` state logic (overview vs tracker vs read-only closed) and the one-active-case behavior on `apply`. Verify `npm run check` passes.

## 7. Wrap-up

- [x] 7.1 Remove dead code (old `StepHandover` usage in form, old `ClearanceGrid`, unused payout fields, old category constants) and confirm `npm run check` reports no new errors or unused exports.
- [x] 7.2 Report to the user what was built and ask them to test: form (3 steps, notice shortfall, off-day, letter), each simulator preset through to Closed, negative-net recoverable case, withdrawal before and after acceptance, light and dark themes, narrow width. Record any layout feedback.
