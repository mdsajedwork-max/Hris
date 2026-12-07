## Context

- `invitations/+page.svelte` already owns the hero, the amber "Needs attention" panel and the `?batch=` switch; only the list body and `BatchView` change.
- `batchRows()` in `invitations.ts` already gives everything a row needs (`started`, `notStarted`, `reminders`, `ageDays`); `recipientRows()` does the same for the detail.
- Table markup to copy: the Participants list and `CoursesTab` (bordered table, `bg-surface-alt` head, `hover:bg-inset` rows) and the `dotfill` bar from `BatchCard`.
- No pagination component exists in the app; `ui/` has `Input`, `Select`, `Button`, `Table`.
- `?batch=` is a search param on the same route, so the page component is not remounted when opening/closing a batch: plain `$state` survives the round trip.

## Goals / Non-Goals

**Goals:** scan and triage hundreds of batches; find a batch by person; work an 800-person batch by status.

**Non-Goals:** master-detail side sheet, virtual scrolling, bulk reminders across batches, CSV export, persisting filters in the URL or storage, grouping rows under a training header.

## Decisions

1. **One pure helper `listBatches(rows, opts, today)`** in `invitations.ts`: applies tab, kind, sent-within and search (title, or recipient name/ID via `employeeById`), sorts, and returns `{ rows, counts }` where `counts` holds Behind/All/Done under the other filters. Asserted in `selfcheck.ts`. Alternative: inline `$derived` in the page, as today; rejected because tab counts and filtering would duplicate the predicate and it can't be asserted.
2. **`sendIndex`** (N of M) is computed in `batchRows()` once: group by `trainingId`, number by `sentAt`. Cheap, and keeps the row component dumb.
3. **Paging is a slice in the page**, `rows.slice((page-1)*25, page*25)`, with a small inline prev/next bar. Both the list and recipients use it; if a third place appears, extract a `Pager.svelte` then. `$effect` resets `page = 1` when tab/filter/search/sort change.
4. **Default tab All, newest first; amber panel stays.** The user did not pick between "chase non-starters" and "audit what was sent"; All + newest preserves today's order, Behind is one click away, and the amber panel still surfaces the urgent ones. Revisit if Behind becomes the habit.
5. **Kind filter as a `Select`**, not chips: it is secondary now that status leads; keeps one row of tabs.
6. **Sortable headers are `<button>`s inside `<th aria-sort>`**: native, accessible, no table library.
7. **Detail email in `<details>`**, closed by default; clicking a recipient sets the preview and sets `open`. Native disclosure, no state for the toggle beyond `bind:open`.
8. **Delete `BatchCard.svelte`**; the row markup lives in the page (one use).

## Risks / Trade-offs

- [Search by recipient scans every batch's recipients per keystroke] → hundreds of batches × hundreds of ids is fine in memory; build a lowercase name map once per `$derived`.
- [Filter state lost on full reload or when shared] → accepted; `?batch=` deep links still work. Move to URL params if people share filtered views.
- [Fixed 25 per page] → no size selector until asked.
