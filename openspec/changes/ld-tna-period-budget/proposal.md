## Why

A cycle's Opens and Closes dates are only the MDP collection window. The period in which the year's trainings run, and which the budget covers, is a separate span. HR should set it per cycle, but today the code fixes it at September to June, worked out from the period name.

The budget is also too coarse for a corporate audit. It is one total with an optional split by category, a batch's cost is one cost-per-head figure, and nothing records what was actually spent.

## What Changes

- **Training period:** a new **From** and **To** date pair on the cycle, set in Setup › Basics and editable only while the cycle is Draft.
  - It must start after the MDP window closes and last at most 12 months.
  - It replaces the fixed September–June window everywhere: the batch date rule, the calendar's months, the budget period, the add-batch form's default dates and the guide's batch.
  - **BREAKING (data):** cycles stored without it fall back to 1 September – 30 June of the period, as now.
- **Budget total in Setup:** HR sets the total in Setup before publishing. Publishing is refused while no total is set. The total and every allocation stay editable afterwards.
- **Allocations:** besides the per-category split, HR can give an amount to a month, a course or a batch. Each allocation, and the total, can be broken down by expense head.
- **Expense heads**, the same list everywhere: Course fee, Trainer fee, Venue, Materials, Food & refreshments, Travel & stay, Certificates & printing, Other.
- **Batch expenses** replace the single cost per head:
  - each line has a head, a basis (fixed, or per person), a planned amount and a note;
  - after delivery, each line gets an actual amount with a bill or reference note;
  - the batch's cost per head is worked out from its lines.

  **BREAKING (data):** an existing batch becomes one per-person Course fee line at its old cost per head.
- **Warnings** (never blocking):
  - a batch over its allocation, its course's, its month's or its category's;
  - a course or batch planned above the average (the total divided by the courses with approved demand, and by the batches planned);
  - planned spend over the cycle total shows a standing "raise the total" flag until HR edits the total.
- **Budget figures:** planned and actual are shown against the budget for the total, each category, month, course and batch. Each figure breaks down by head.
- **Trainings and courses kept apart:**
  - Plan has a Trainings section (batches) and an E-learning courses section, from the MDPs' Course column;
  - each course is costed once for everyone enrolled, with planned and actual expenses;
  - both count in the budget.
- **Delivery report:** it uses planned and actual expenses in place of cost per head, and its CSV adds the breakdown by head.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `ld-tna-cycles`:
  - "Cycle setup" gains the training period and the budget total;
  - "Publish a cycle" is refused without a budget, and the training period is locked once published.
- `ld-tna-batches`:
  - "Batches" takes its dates from the training period and its cost from expense lines;
  - a new "Batch expenses" requirement covers planned and actual lines.
- `ld-tna-calendar-budget`:
  - "Annual training calendar" shows the training period's months;
  - "Training budget" gains allocations, expense heads, planned and actual figures and the warnings.
- `ld-tna-delivery`: "Delivery report" uses planned and actual expenses.

## Impact

- **Types and data rules:** `tna/types.ts` (Cycle.training, Budget allocations, ExpenseHead, Batch.expenses), `tna/cycle.ts` (defaults and checks), `tna/batches.ts` (`dateError`, batch cost), `tna/budget.ts` (spend, lines, warnings, calendar months), `tna/delivery.ts` (report costs).
- **Stores and seed:** `tna/cycles.svelte.ts` (setup, publish check, budget, expenses, loading old data), `tna/seed.ts`.
- **Screens:**
  - `cycles/CycleEditor.svelte` (Basics: training period, budget total);
  - `batches/BatchEditor.svelte` and `CourseBatches.svelte` (expense lines, actuals);
  - `calendar/CalendarTab.svelte` and `BudgetPanel.svelte` (allocations, breakdowns, warnings);
  - the delivery report.
- **Guide and self-check:** `guide/actions.ts` (the batch's dates come from the period); self-check asserts.
- No new dependencies.
