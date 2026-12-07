Order: every task leaves `npm run check` and the self-check green.

## 1. Data and rules

- [x] 1.1 Add `Cycle.budget` and `cycleStore.setBudget` (design 1). Verify with self-check asserts: whole numbers ≥ 0; categories above the total are refused with "Category amounts add up to more than the total"; null clears the budget.
- [x] 1.2 Add `tna/budget.ts` (design 2–4): `categoryOfBatch`, `spend`, `budgetLines`, `overBy`, `calendar`. Verify with self-check asserts:
  - committed counts Scheduled through No-show and actual counts Enrolled through No-show, matching the delivery report's planned and actual cost;
  - a `new:` batch counts as Additional;
  - remaining and over are right for the total and a category;
  - overBy gives the spec's 20,000 IT Skills overrun, and nothing when there is no budget;
  - the calendar has 10 months Sep–Jun, places a batch in its start month, and has month totals that add up.

## 2. UI

- [x] 2.1 Add `calendar/BudgetPanel.svelte` and `calendar/CalendarTab.svelte`, at `view=calendar` on Closed cycles before Plan (design 4–5). Verify `npm run check` passes.
- [x] 2.2 Make PlanTab open a course and a new batch from `?course=&month=`, give BatchEditor a `start` prop, and add the over-budget warning lines (design 3–4). Verify `npm run check` passes.

## 3. Checks

- [x] 3.1 Run `npm run check` and the self-check (temporary `.selfcheck-run.mjs`, deleted afterwards). Both must pass with no warnings.
- [ ] 3.2 Browser check by the user:
  - on a closed cycle open Calendar, set a budget with a category split, and see the refusal when categories exceed the total;
  - click an empty month and add a batch there;
  - see the over-budget warning;
  - see committed, actual and remaining move.
