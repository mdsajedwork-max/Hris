## 1. Data rules

- [x] 1.1 In `catalogueDraft.ts`, add `noType` to `Checks` and `checks()` (design D1). In `parseCatalogueCsv`, report a coded row without a type as "A course or training needs a type". Verify with asserts in `training/selfcheck.ts`:
  - A subject-level course is in `noType`, not `unpublished` / `hiddenBy`, and its subject isn't `empty`.
  - A course in a type is not in `noType`.
  - A coded row without a type is a problem.

  The self-check prints `ok`.
- [x] 1.2 In `store.svelte.ts`:
  - Make `assignTo`'s `typeId` required and delete `clearType`.
  - `publishCatalogue` refuses while `noFolder` or `noType` is non-empty.
  - `importCatalogue` places coded rows only into types (design D2).

  Verify with the self-check: publish is refused with a subject-level course and succeeds once it is moved into a type. Fix the existing assert that assigns to a subject. `npm run check` passes.

## 2. Course & training lister

- [x] 2.1 `MoveDialog.svelte`: list Types only, with their full path. Verify that `npm run check` passes.
- [x] 2.2 `FolderContents.svelte` (design D3):
  - Subject: types plus a "Not in a type" list with Move, and no "Add courses or trainings".
  - Type: courses with Add and Move, and no Remove.

  Verify that `npm run check` passes.
- [x] 2.3 `CheckBar`: add a "N not in a type" chip. `CourseListerTab`: when that check is chosen, show those courses as a list with Move (reusing the no-folder list). `PublishDialog`: block on both, listing which courses need a type. `SubjectCard`: tag subject-level courses "Not in a type" (design D5). Verify that `npm run check` passes.

## 3. Course form

- [x] 3.1 `draft.ts`:
  - Add `typeId` to `TrainingDraft` and `blankDraft`.
  - Copy it in `toDraft`, and write it in `fromDraft` (omitted when empty).
  - Label it "type" in `FIELD_LABEL`.

  `form.svelte.ts`: `setCategory` clears the type, and a new `setSub` clears it too. `validation.ts` `basics()`: require a type of the chosen sub-category (design D4). Verify with self-check asserts: a missing or foreign type gives the error, a valid one passes, and `toDraft` → `fromDraft` keeps `typeId`.
- [x] 3.2 `CourseBasics.svelte`: add a required Type select after Sub-category (active types plus the current one), disabled with "Add a type to this sub-category in the Course & training lister first" when there are none. Sub-category changes go through `form.setSub`. Verify that `npm run check` passes.

## 4. Final check

- [x] 4.1 Run the self-check (prints `ok`) and `npm run check` (0 errors, 0 warnings). Then ask the user to check these in the browser:
  - Seed courses show as "Not in a type", and Publish is blocked.
  - Moving them into types unblocks it.
  - A Subject offers no "Add courses or trainings".
  - Move lists Types only.
  - The course form requires a Type and clears it when the sub-category changes.
