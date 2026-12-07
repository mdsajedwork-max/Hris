## 1. Data model

- [x] 1.1 In `tna/types.ts`:
  - add `EXPENSE_HEADS`, `ExpenseHead`, `ExpenseLine` and `Allocation`;
  - extend `Budget` (heads, and the byMonth, byCourse and byBatch maps; `byCategory` as `Allocation`);
  - add `Cycle.training`;
  - replace `Batch.costPerHead` with `Batch.expenses`.

  Verify that `npm run check` lists every place that breaks, then fix them in the tasks below.
- [x] 1.2 In `tna/cycle.ts`:
  - add `defaultTraining(period, closes)`;
  - extend `validateCycle` with the training-period checks: after closes, end not before start, at most 12 months, and the messages from the spec.

  Verify with self-check asserts for the defaults, starting before closes, and 13 months.
- [x] 1.3 Normalise old data in `cycleStore.ensure()` (training period, category allocations, batch expenses) and seed the sample cycle's training period. Verify with a self-check assert that a stored old-shape cycle and batch load with a Course fee line and a September–June period.

## 2. Window and money rules

- [x] 2.1 Add `trainingOf(c)`. Make `dateError`, `calendar()`, the BatchEditor default start and the guide's batch dates use it. Verify with self-check asserts: an August date is refused for a September–June period; a January–December period gives 12 calendar months.
- [x] 2.2 In `tna/budget.ts`:
  - add `headcount`, `plannedOf`, `actualOf` and `costPerHead`;
  - rewrite `spend()` to give planned, actual and heads per total, category, month, course and batch.

  Verify with self-check asserts on the spec's breakdown example (40,000 planned, 1,600 per head) and the actuals example (37,100).
- [x] 2.3 Rewrite `budgetLines()`, extend `budgetError()` (heads not above an amount), and replace `overBy()` with `warnings()` (allocations, the averages per course and per batch, the total) and `overTotal()`. Verify with self-check asserts on the spec scenarios: over an allocation, over the average (65,000 against 50,000) and over the total.
- [x] 2.4 Delivery report in `tna/delivery.ts`: planned and actual from the helpers ("Not recorded" when none), cost per completed from actual, and CSV columns per head. Verify with a self-check assert on the 30,000 / 2,500 scenario and the CSV header.

## 3. Store

- [x] 3.1 In `cycles.svelte.ts`:
  - `updateCycle` takes `training` (Draft only) and the budget total;
  - `publish` refuses with "Set the training budget";
  - Published refuses `training`.

  Verify with self-check asserts.
- [x] 3.2 Batches:
  - `batchFields`, `addBatch` and `updateBatch` take `expenses`, and new batches start with a Course fee line;
  - add `recordActuals(batchId, lines)`, allowed after the training exists.

  Verify with self-check asserts, and that the guide's `addBatch` still passes.
- [x] 3.3 `setBudget` accepts allocations with head splits. Verify that it refuses heads above an amount.

## 4. Screens

- [x] 4.1 CycleEditor › Basics: Training period (two dates, Draft only) and Budget total, with inline errors. Verify that `npm run check` passes and the user browser-checks it.
- [x] 4.2 BatchEditor: the expense table (head, Fixed/Per person, planned, note, + Add expense, remove), live planned total and cost per head, the warnings list, and the optional batch budget with head split. Verify that `npm run check` passes and the user browser-checks it.
- [x] 4.3 CourseBatches: planned / actual on each row, and "Record actuals" inline (actual and bill or reference per line, + Unplanned expense). Verify that `npm run check` passes and the user browser-checks it.
- [x] 4.4 BudgetPanel and CalendarTab:
  - the total with its heads;
  - Category, Month, Course and Batch allocation sections, with budget, planned, actual and remaining, and the head breakdown;
  - the over-total banner on Calendar and Plan;
  - calendar columns from the training period.

  Verify that `npm run check` passes and the user browser-checks it.
- [x] 4.5 Delivery tab: the "Not recorded" actual state, and the export uses the new CSV. Verify that `npm run check` passes.

## 4b. Trainings and e-learning courses

- [x] 4b.1 Plan shows Trainings (batches, labelled "Training") and E-learning courses (approved MDPs' Course column), each course with planned and actual expenses (`setCoursePlan`), counted in the budget's total, category and "Training or course". Verify with a self-check assert (2 enrolled, 2,000 planned, in the total and over the total).

## 5. Check

- [x] 5.1 Run `npm run check` and the self-check; both must pass with 0 errors. The guide's tasks still pass.
- [ ] 5.2 User browser check:
  - set up a cycle with a January–December training period and a budget;
  - publish it;
  - plan a batch with several expense lines;
  - record actuals;
  - see the breakdowns, warnings and over-total flag;
  - export the delivery report.
