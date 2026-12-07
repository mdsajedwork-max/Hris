## 1. Draft data and pure helpers

- [x] 1.1 In `training/types.ts` add `Placement { categoryId; subCategoryId; typeId? }` and `CatalogueDraft { categories: Category[]; placements: Record<string, Placement> }`. In `store.svelte.ts` add an optional `draft` to `Stored`, load it when present (older records load with `draft` undefined), save it with the rest, and clear it in `reset()` (design D1, Migration Plan). Verify that `npm run check` passes.
- [x] 1.2 Add `training/catalogueDraft.ts` with `changes(live, draft, trainings)` and `checks(folders, trainings, placeOf)` (design D4). Verify with asserts in `training/selfcheck.ts`:
  - No draft or an identical draft gives no changes.
  - A rename, an add, a delete, a hide and an audience change each give one entry.
  - A moved course gives one entry with its old and new paths.
  - A placement pointing at a deleted type is counted under `noFolder`.
  - An empty type is counted under `empty`.
  - A draft course is counted under `unpublished`.
  - A course under a hidden subject is counted under `hiddenBy`.

  The self-check prints `ok`.

## 2. Store: write to the draft, publish, discard

- [x] 2.1 Add a private `edit()` that creates the draft from a snapshot of live `categories` on first use. Point every folder method (`add/rename/toggle/delete` for Category, Sub and Type, and `setSeenBy`) at the draft's folders, including duplicate-name checks (design D2). Verify with the self-check: after `addCategory`, live `categories` is unchanged and `draft.categories` has the new category. `npm run check` passes.
- [x] 2.2 Make `assignTo` and `clearType` write `draft.placements` instead of the course. Add `folders`, `placeOf(t)` and `useOf(id)` (design D3), and use `useOf` in the delete-in-use checks. Verify with the self-check: after `assignTo`, the course's own fields are unchanged and `placeOf` returns the new folder; deleting a folder that a draft placement uses is refused.
- [x] 2.3 Add `publishCatalogue()` and `discardCatalogue()` (design D5). Verify with the self-check:
  - Publishing copies the folders, applies only the placed courses, and leaves a course changed outside the draft as it was.
  - Publishing is refused while `noFolder` isn't empty.
  - Discard leaves live data untouched and clears the draft.

## 3. Course lister UI

- [x] 3.1 Add `lister/SubjectCard.svelte`: a subject name with a count, empty / hidden / limited markers, types as lines, and course titles with a published dot in "Folders + courses" view. Clicking the card or a type line opens that folder. Verify that `npm run check` passes.
- [x] 3.2 Add `lister/CheckBar.svelte`: four counts as toggle chips from `checks`, or "All in place". Add `lister/DraftBanner.svelte`: "Draft: N changes not live yet", Review and publish, and Discard with confirmation, or "No changes to publish" when the change list is empty. Verify that `npm run check` passes.
- [x] 3.3 Add `lister/PublishDialog.svelte` on `Modal`: the change list in plain words, checks as warnings, and the blocking "place these courses first" list. "Publish changes" stays disabled while any course is in no folder. Verify that `npm run check` passes.
- [x] 3.4 Rewrite `CourseListerTab.svelte` (design D6):
  - A toolbar with search, the Folders / Folders + courses switch and "+ Category".
  - The banner and the check bar.
  - The category map: sticky headings with totals, Who-can-see summary and "+ Subject", and a grid of `SubjectCard`s.
  - Search and check filtering that keeps ancestor folders.
  - A "no match" state with Clear, and the empty-catalogue prompt.

  Verify that `npm run check` passes.
- [x] 3.5 Open `FolderContents.svelte` in a folder panel (`Modal`) from the map. Make it read `folders`, `placeOf` and `useOf` instead of live data, and remove its duplicate child lists and the level-root prompt. A new category opens its panel after it is added. Verify that `npm run check` passes.
- [x] 3.6 Delete `FolderTree.svelte` and the Expand all / Collapse all and "Add a category" code. Verify that no file imports `FolderTree` (`grep`) and `npm run check` passes.
- [x] 3.7 Check the reduced-motion and keyboard paths: the map items are buttons, the panel closes with Escape, and transitions are skipped under `prefers-reduced-motion`. Verify by reading the code and running `npm run check`.

## 4. One place to edit folders

- [x] 4.1 Make `CategoriesTab.svelte` view-only: keep names, active badges and live use counts, and remove the add, rename, toggle and delete controls. Add an "Edit in Course lister" link to `/learning-development/needs?tab=lister`, and a note when `trainingStore.draft` exists. Verify that `npm run check` passes.
- [x] 4.2 In `routes/learning-development/needs/+page.svelte`, start on the tab named by `?tab=` (level, cluster or lister), following the certificates page pattern. Verify that `npm run check` passes.

## 5. Final check

- [x] 5.1 Run the self-check (prints `ok`) and `npm run check` (0 errors, 0 warnings). Then ask the user to check these in the browser:
  - The map with the seed data and with many folders.
  - Search and check filters.
  - An edit creates the banner, and learners' Browse list is unchanged before publishing.
  - Publishing applies the changes and Discard drops them.
  - Training Settings is view-only, and its link opens the Course lister.
