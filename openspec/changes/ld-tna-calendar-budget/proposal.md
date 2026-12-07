## Why

The doc puts an **Annual Training Calendar** between the closed cycle's demand report and batching (`LMS_TNA_Workflow_Plan.md` §3 S4, E1), and lists **budget** with the admin reports (§2.1). After P5 and P6, HR can plan batches one course at a time and see delivered cost afterwards. They still can't:
- see the year at a glance: what runs in which month, which demand is still unplaced, which months are empty or overloaded;
- set a training budget and check planned spend against it.

This is phase **P7**, which completes the planning half of doc §3 S4.

## What Changes

- **New: a Calendar tab** on a closed cycle in TNA Cycles, placed before Plan.
  - It is a grid from September to June of the cycle's year: one row per course with approved demand, one column per month.
  - Each cell shows the batches starting that month, with people placed and seats.
  - Each row shows how many people are still to place.
  - The grid has month totals for batches, people and planned cost, and flags months with no batches.
  - Clicking a course opens it on the Plan tab. Clicking an empty month cell opens Plan with a new batch for that course starting on the 1st of that month (or the earliest allowed day).
- **New: the training budget** for the cycle, set on the Calendar tab.
  - There is one **total**, and HR can split it across the categories Soft Skills, IT Skills, Physio, Functional and Additional. The category amounts can't add up to more than the total.
  - For the total and for each category with an amount, the tab shows:
    - **committed**: people placed or enrolled in batches × the batch's cost per head;
    - **actual**: people enrolled × cost per head;
    - **remaining**: budget minus committed.
  - Anything over budget is flagged.
- **Over-budget warning:** the batch editor shows "This batch takes the budget over by X" (for the total and for the course's category) when adding or changing a batch would go over. It is a warning only; the batch can still be saved.

**Defaults:**
- No budget set means nothing is checked.
- A batch's category is its course's category; a course kept as a new course counts as Additional.
- Amounts are whole numbers in the company currency, with no currency selection.
- The months follow the batch date window (Sep–Jun).

**Out of scope:**
- multi-year budgets;
- per-business budgets;
- invoices or actual spend entered by hand;
- approving the budget itself;
- a calendar for cycles that are not closed.

## Capabilities

### New Capabilities
- `ld-tna-calendar-budget`: the Calendar tab (month grid, unplaced demand, month totals, jump to Plan) and the cycle training budget (total plus category split, committed, actual and remaining, over-budget flags).

### Modified Capabilities
- `ld-tna-batches`: "Batches": the batch editor warns when the batch would take the budget over.

## Impact

- **Data:**
  - `tna/types.ts`: `Cycle.budget?: { total: number; byCategory: Partial<Record<TnaCategory, number>> }`;
  - `tna/budget.ts` (new, pure): `categoryOfBatch`, `spend`, `budgetLines`, `overBy`, `calendar`;
  - `tna/cycles.svelte.ts`: `setBudget`.
- **UI:**
  - `components/learning-development/calendar/CalendarTab.svelte` and `BudgetPanel.svelte`;
  - TNA Cycles: `view=calendar` on closed cycles;
  - PlanTab: opens a course or a new batch from `?course=&month=`;
  - BatchEditor: the warning;
  - `training/selfcheck.ts`.
- Storage key unchanged (the field is optional). No new dependencies.
- **Ordering:** depends on `ld-tna-batches`.
