## 1. Data at size

- [x] 1.1 In `requests/needs.ts`, add `demandIndex` (design D1), switch `groupDemand` and `topicPeople` to a `Map` lookup, and add `PeopleFilter`, `filterPeople`, `breakdown`, `sortPeople`, `pageOf` and `pageNumbers` (design D5). Verify with asserts in `training/selfcheck.ts`:
  - The existing grouping asserts still pass.
  - Facet counts exclude their own filter.
  - Sorting by date, name and department works.
  - `pageOf` returns at most 25 items, and `pageNumbers(5, 37)` is compact.
  - The size check (design D7): 5,000 generated employees and 15,000 requests give distinct people per topic, correct totals, and breakdowns that add up.

  The self-check prints `ok`.
- [x] 1.2 In `requests/store.svelte.ts`, add the shared `topics` `$derived` (design D2), with a `ponytail:` note on the local-storage limit. In `needs/+page.svelte`, make the badge read `requestStore.topics.length`. Verify that `npm run check` passes.

## 2. Requests tab

- [x] 2.1 Rework `RequestsTab.svelte` into the light list (design D3):
  - one-line rows with the department bar and Open;
  - the summary line;
  - the debounced search, department and Asked by filters;
  - "Show 25 more" with a shown-of-total count;
  - no-match and nothing-asked states;
  - the topic-gone note.

  Remove the inline expand and the row-level Plan a training. Verify that `npm run check` passes.
- [x] 2.2 Add `needs/Breakdown.svelte` (design D6): up to 6 bars, "+N more", bars as `aria-pressed` buttons, selected style. Verify that `npm run check` passes.
- [x] 2.3 Add `needs/TopicView.svelte`, opened from `?topic=` (design D4):
  - the trail and counts;
  - Plan a training for admins;
  - three breakdowns that filter;
  - a filter strip with Clear all;
  - debounced search, department / level / cluster selects and sort;
  - 25 people per page with page numbers and "Showing a–b of N", resetting to page 1 on any change;
  - Back that keeps the list's state.

  Levels and clusters are read once. Verify that `npm run check` passes.

## 3. Final check

- [ ] 3.1 Run the self-check (prints `ok`) and `npm run check` (0 errors, 0 warnings). Then ask the user to check these in the browser, using the dev simulator's extra weeks for more requests:
  - The list rows, summary, filters and Show more.
  - Opening a topic and the link with `?topic=`.
  - Breakdowns filter the people, and the filter strip and Clear all work.
  - Search, sort and pages work.
  - Back keeps the list's state.
  - Plan a training still pre-picks everyone in the topic.
  - Trainers see no Plan.
