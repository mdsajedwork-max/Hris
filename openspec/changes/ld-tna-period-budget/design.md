## Context

**Today:**
- A cycle has `period` ("2026-2027"), `opens` and `closes` (the MDP window), and an optional `budget` of `{ total, byCategory }`.
- The training window is worked out from `period` in four places:
  - `dateError` in `tna/batches.ts` (1 Sep – 30 Jun);
  - `calendar()` in `tna/budget.ts` (ten months);
  - `BatchEditor.svelte` (the default start);
  - `guide/actions.ts` (the fallback dates).
- A batch has one `costPerHead`. `spend()` and the delivery report count people placed or enrolled × cost per head, and the delivery report's "actual" means people enrolled × cost per head.
- The budget is edited in `calendar/BudgetPanel.svelte` through `cycleStore.setBudget`. Over-budget checks (`overBy`) warn in the batch editor.

**Decisions with the user:**
- The training period is set at setup, editable only while Draft, starts after Closes, and lasts at most 12 months.
- The budget total is set in Setup before publishing and stays editable.
- Allocations can be made per category, month, course and batch, each with a breakdown by expense head.
- The average used for warnings is worked out automatically.
- Expenses are recorded as planned and actual.

## Goals / Non-Goals

**Goals:**
- One source for the training window.
- An itemised, auditable budget: budget → planned → actual for every head, category, month, course and batch.
- Warnings that never block planning, with a standing flag while planned spend is over the total.

**Non-Goals:**
- Approval workflows for spend.
- Currency handling (amounts stay whole Taka as now).
- Uploading bill files (a note or reference only).
- Changing the training period after publishing.

## Decisions

### Data shape (`tna/types.ts`)
```ts
export const EXPENSE_HEADS = ['Course fee', 'Trainer fee', 'Venue', 'Materials', 'Food & refreshments', 'Travel & stay', 'Certificates & printing', 'Other'] as const;
export type ExpenseHead = (typeof EXPENSE_HEADS)[number];
export interface ExpenseLine { id: string; head: ExpenseHead; basis: 'fixed' | 'person'; planned: number; note: string; actual?: number; actualNote?: string }
export interface Allocation { amount: number; heads?: Partial<Record<ExpenseHead, number>> }
export interface Budget {
  total: number; heads?: Partial<Record<ExpenseHead, number>>;
  byCategory: Partial<Record<TnaCategory, Allocation>>;
  byMonth?: Record<string, Allocation>;   // 'YYYY-MM'
  byCourse?: Record<string, Allocation>;  // courseKey
  byBatch?: Record<string, Allocation>;   // batch id
}
Cycle.training: { from: string; to: string }
Batch.expenses: ExpenseLine[]   // replaces costPerHead
```
- An unplanned actual-only line has `planned: 0` and `basis: 'fixed'`.
- `byCategory` changes from numbers to `Allocation`.
- **Why separate maps, not one list of allocations:** each map is looked up by its own key on every warning check, so a lookup is O(1). The UI shows each map as its own section.

### Loading old data
`cycleStore.ensure()` normalises stored data once:
- a cycle without `training` gets 1 Sep – 30 Jun of its period;
- `byCategory` numbers become `{ amount }`;
- a batch with `costPerHead` and no `expenses` becomes one per-person Course fee line.

The storage key stays the same, so nobody's sample data is wiped.

### One window helper
`trainingOf(c)` returns `c.training`. The four places that worked out the window call it:
- `dateError` checks against it;
- `calendar()` lists the months from `from` to `to`;
- BatchEditor's default start is `max(from, today + 14 days)`;
- the guide's batch uses the two days before today, falling back to `from`.

**Seed:** the sample cycle trains from 1 Sep of its first year to 30 Jun of its second. That is before its sample close date, but this is only a seed, and the rule is checked when Setup is saved. This keeps the guide's batch two days before today valid, so attendance can be marked.

### Money helpers (`tna/budget.ts`)
- `headcount(b) = b.placed.length || b.capacity`.
- `plannedOf(b)` gives per head and in total: fixed lines count their amount; per-person lines count amount × headcount.
- `actualOf(b)` gives the sum of recorded `actual`, or `null` when none is recorded.
- `costPerHead(b) = planned total / headcount`.
- `spend(c, batches)` returns, for the total, each category, month (from the start date), course and batch, a `{ planned, actual, heads: { [head]: { planned, actual } } }`. It replaces the old committed/actual counted by line status.
  - **Why drop the status-based count:** planned now means what the batch will cost as planned, which follows its people placed. Actual is what was really spent, as recorded, not people enrolled × a rate.
- `budgetLines()` returns lines for the total, then each allocated category, month, course and batch, each with remaining and over.
- `warnings(c, mdps, batches, draft)` replaces `overBy` and checks:
  - the draft batch's own allocation, then its course, month and category allocations;
  - the average per course (the total ÷ courses with approved demand), when the course has no allocation;
  - the average per batch (the total ÷ batches, counting the draft), when the batch has no allocation;
  - the total.

  It returns `{ label, by }[]` messages.
- `overTotal(c, batches)` gives planned minus the total when positive. The Calendar and Plan tabs show the standing flag from it.

### Store (`tna/cycles.svelte.ts`)
- **`validateCycle`** gains the training-period checks:
  - after closes;
  - to ≥ from;
  - `to < addMonths(from, 12)`.

  Defaults come from `defaultTraining(period, closes)`.
- **`updateCycle`:**
  - while Draft it takes `training` and `budgetTotal`;
  - once Published, `training` is refused with the existing "only close date…" message, extended to the budget.
- **`publish`** refuses with "Set the training budget" when `!c.budget`.
- **Budget setters:** `setBudget` takes the extended `Budget`; `budgetError` also checks every allocation's head parts.
- **Batches:**
  - `batchFields` validates `expenses` (whole numbers ≥ 0, a head and a basis) in place of `costPerHead`;
  - `addBatch` and `updateBatch` take `expenses`;
  - `recordActuals(batchId, lines)` sets actual amounts and notes, and is allowed after the batch has a training.

### Screens
- **CycleEditor › Basics:** a "Training period" row with two date inputs, disabled unless Draft, and a "Budget total" row (whole Taka) with an inline error.
- **BatchEditor:**
  - an expense table (head select, Fixed/Per person, planned, note, remove, "+ Add expense") that replaces "Cost per head";
  - live planned total and cost per head;
  - the warnings list;
  - an optional "Batch budget" amount with its head split.
- **CourseBatches:** each batch row shows planned / actual. "Record actuals" opens the actual column inline, with an actual amount and a bill or reference note per line, plus "+ Unplanned expense".
- **BudgetPanel / CalendarTab:**
  - the total and its heads, and allocations in four collapsible sections (Category, Month, Course, Batch), each row showing budget, planned, actual and remaining, with an expandable breakdown by head;
  - the standing over-total banner;
  - the calendar's columns from `calendar()`.
- **Delivery report:** planned and actual from the helpers; CSV columns `Planned <head>` and `Actual <head>`.

## Risks / Trade-offs

- **The meaning of "planned" changes** from status-based counting to batch planning. Totals shown on existing sample data will differ slightly; that is acceptable for demo data and documented here.
- **Larger batch editor.** Mitigation: the expense table starts with one line and the extras sit behind "+ Add expense". The batch budget sits behind a disclosure.
- **Average warnings are noisy early on**, when there are few batches and the average per batch is high. They are informational only and never block.
- **The seed is valid only by exception** (its training starts before its close date). Mitigation: Setup's check runs only on save, and the dev simulator and the guide never save Setup.

- **Dev simulator publish:** the dev simulator's Back/Next publishes with `publish(id, true)`, which skips the setup checks, so the sample cycle (whose training starts before its window closes) can be moved Draft → Published again. Normal publishing still runs every check, and it always needs a budget total.

## Migration Plan

Front end only. Normalisation runs on load in `cycleStore.ensure()`. No storage-key bump, and no data is lost. Reset sample data re-seeds with the new shape.
