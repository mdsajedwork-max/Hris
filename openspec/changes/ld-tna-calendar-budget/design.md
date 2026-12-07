## Context

See proposal.md, under Why. Batches live in `cycleStore.batches`, each with `courseKey` (the catalogue course id, or `new:<topic>` for a kept Additional line), dates, `placed` refs and `costPerHead`. `courseSummary` (`tna/batches.ts`) already gives each course's demand and still-to-place counts. The Plan tab (`batches/PlanTab.svelte`) opens courses through local state. Everything is stored in local storage.

## Goals / Non-Goals

**Goals:**
- One pure module, `tna/budget.ts`, for spend and the calendar, so the Calendar tab, the budget panel and BatchEditor share the same numbers.
- Reuse `courseSummary` and the Plan tab for the actual planning. The calendar is a view plus deep links, not a second editor.

**Non-Goals:**
- Drag-to-move batches on the calendar.
- Spend from invoices.

## Decisions

### 1. Data

`Cycle.budget?: { total: number; byCategory: Partial<Record<TnaCategory, number>> }` is optional, so the storage key stays the same.

`cycleStore.setBudget(cycleId, budget | null)` does the following:
- validates whole numbers ≥ 0, and that the category sum is no more than the total;
- clears the budget when given null;
- is allowed on a published or closed cycle.

### 2. Spend

`categoryOfBatch(c, b)` returns `'Additional'` for a `new:` key; otherwise it returns the `category` of the cycle offering whose `courseId === b.courseKey`.

`spend(c, mdps, batches)` returns `{ total: { committed, actual }, byCategory }`:
- **committed** = Σ over each batch of (its `placed` refs whose line status is Scheduled, Enrolled, Completed or No-show) × `costPerHead`;
- **actual** = the same with Enrolled, Completed or No-show.

These use the same status rules as the delivery report's planned and actual cost, so the two reports agree. `budgetLines(budget, spend)` gives rows `{ label, budget, committed, actual, remaining, over }` for the total and for each category with an amount.

### 3. Over-budget warning

`overBy(c, mdps, batches, draft: { batchId?, courseKey, people, costPerHead })` computes the extra commitment:

> (the preview's placed count × cost per head) − (the existing batch's current commitment)

It returns `{ total?: number; category?: { name, by } }` for each line the result would exceed.

BatchEditor already has `preview.placed`. It shows one warning line per exceeded budget, in `text-status-late-text`, under the preview line. Saving is never blocked.

### 4. Calendar

`calendar(c, rows: CourseRow[])` returns:
- `months`: 10 ISO month keys, Sep..Jun;
- `cells`: per row, a `Map<month, Batch[]>` keyed by `startDate.slice(0, 7)`;
- `totals` per month: `{ batches, people, cost }`.

UI: `calendar/CalendarTab.svelte`:
- `BudgetPanel` at the top;
- below it, a horizontally scrollable rounded-xl table with a sticky course column, month columns, a "to place" column and a totals row;
- each batch in a cell is a small `bg-primary-soft` pill showing placed/capacity;
- empty month totals are marked "—" in muted amber.

Links are `?cycle=<id>&view=plan&course=<key>` and `&month=<YYYY-MM>`. PlanTab reads `course` and `month` on mount:
- it opens that course;
- with `month`, it opens CourseBatches in adding mode with a start date of `max(<month>-01, firstDay)`, where BatchEditor gets an optional `start` prop.

### 5. Budget panel

`calendar/BudgetPanel.svelte` has two parts:
- **View:** divided rows (label, budget, committed, actual, remaining) with a red "Over by X" pill, plus a committed/budget bar in a `bg-inset` track.
- **Edit:** inline (no modal), with a total `NUMBER_FIELD` and one per category. Remove budget sits apart, with an inline confirm.

## Risks / Trade-offs

- [Cost per head edited on the course after batches exist] → spend uses each batch's own `costPerHead`, as stored.
- [A batch starting in one month and ending in the next] → it is shown in its start month only. This is enough for planning.
