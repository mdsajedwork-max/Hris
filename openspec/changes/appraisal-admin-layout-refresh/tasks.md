## 1. Store derivations

- [x] 1.1 Add `daysLeft`, `attentionItems` and `stepReadiness(stage)` to the store; verify with a temporary check in the UI tasks below that counts match the mock data (1 pending request group, missing self-ratings, open concerns).

## 2. Building blocks

- [x] 2.1 Build `SubTabs`, `StatusStrip`, `NeedsAttention`, `ProgressFunnel` and `StepBar` (sticky, checklist chips, existing confirm modal); verify each renders in isolation on the admin page at Setup.
- [x] 2.2 Remove nested cards: content components become bare and each view renders a single `Card`; verify no card contains another card in Setup, Topic Review and Calculation.

## 3. Dashboard

- [x] 3.1 Recompose the Dashboard (status strip, compact KPIs, Needs attention + progress panel, results table only from Calculation); verify the strip button opens the current step, the merged list shows requests + behind + concerns, and results are not rendered at Self-Rating.

## 4. Manage cycle

- [x] 4.1 Narrow the vertical stepper (200px, compact rows) and add the sticky `StepBar` to the current step; verify the bar stays visible while scrolling the assignment table and Launch is disabled naming the missing employee.
- [x] 4.2 Add sub-tabs (`&tab=` in the URL): Setup → Assign topics (default) / Templates / Cycle details; Calculation → Corp scores (default) / Preview; verify one view at a time and that changing step resets to the default sub-tab.
- [x] 4.3 Past steps show a short read-only summary and future steps "Opens on …"; verify Setup after launch and Calculation before it.

## 5. Verification

- [x] 5.1 Run `npm run check` and verify 0 errors.
- [x] 5.2 Re-run the admin scenarios from a fresh load (create/assign topics, launch, walk every step to Closed, reminders, request approve/reject, Corp validation) and verify nothing regressed; check the layout at 1280px and a narrower width.
