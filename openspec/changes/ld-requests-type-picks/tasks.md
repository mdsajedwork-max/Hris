## 1. Tick data

- [x] 1.1 Add `TypePick` to `requests/types.ts` and `seedPicks` to `requests/simulate.ts` (design D1, D2). In `requests/store.svelte.ts`:
  - save `picks`, and seed them when they're missing;
  - add `markPicksPlanned(ids, trainingId)`;
  - add `tree = $derived(pickTree(...))`.

  Make the needs page badge read the number of Types in the tree. Verify with self-check asserts:
  - The seed is deterministic.
  - It has one tick per person per Type.
  - Every tick is on an active Type the person may see.
  - `markPicksPlanned` sets the status and `trainingId`.

  `npm run check` passes.
- [x] 1.2 In `requests/needs.ts`, add `pickTree` (design D3), and move the people helpers to the `{ e, at }` shape (design D4). Verify with self-check asserts:
  - A planned tick or a tick on a missing Type is left out.
  - Someone who ticked two Types in one Subject counts once in that Subject and that Category.
  - Breakdowns use the month ticked, and the date sort uses the date ticked.
  - The rewritten size check (5,000 employees, 15,000 ticks over 300 Types) gives correct counts at every level.

  The existing grouping asserts for the free-text flow still pass. The self-check prints `ok`.

## 2. Requests tab

- [x] 2.1 Rework `RequestsTab.svelte` into the folder levels (design D5):
  - Category, Subject and Type rows with rolled-up counts, the department bar and child counts, paged at 25;
  - the `folder` address, Back by `history.back()`, and a fallback with a note;
  - the summary line;
  - search at the top level as a flat Type list with paths;
  - department and people filters at every level;
  - no-match and nothing-asked states.

  Verify that `npm run check` passes.
- [x] 2.2 Rename `TopicView.svelte` to `TypeView.svelte` and adapt it (design D6):
  - the path line header;
  - breakdowns by month ticked;
  - person rows with the date ticked and no reason;
  - Plan a training to `need=type:<typeId>`.

  Verify that `npm run check` passes.

## 3. Plan from a Type

- [x] 3.1 Let `TrainingForm` prefill take a `place`. Handle `need=type:<typeId>` in `create/+page.svelte`: title, place, the "Requested: <Type>" people pick, and `markPicksPlanned` on save (design D7). Verify with a self-check assert: a form built with `place` has that category, sub-category and type. `npm run check` passes.

## 4. Final check

- [ ] 4.1 Run the self-check (prints `ok`) and `npm run check` (0 errors, 0 warnings). Then ask the user to check these in the browser:
  - Categories → Subjects → Types → people, with counts.
  - Back and browser Back move up a level.
  - Search and the filters work.
  - The Type view breakdowns, filters, sort and pages work.
  - Plan a training opens the form with the folder and the people filled in, and saving removes the Type.
  - Trainers see no Plan.
