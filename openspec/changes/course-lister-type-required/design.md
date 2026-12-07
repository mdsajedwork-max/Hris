## Context

See proposal.md for the motivation.
- A course stores `categoryId`, `subCategoryId` and an optional `typeId`. The lister's draft keeps moves in `placements` (course-lister-review-publish).
- `checks()` in `catalogueDraft.ts` already returns the lists that drive the check bar and the publish gate.
- `store.update` keeps the type when an edit keeps the same category and sub-category.
- The course form draft (`TrainingDraft` in `draft.ts`) has no `typeId`. `fromDraft` builds the saved course without one, and `validation.ts` `basics()` checks only category and sub-category.

## Goals / Non-Goals

**Goals:**
- One rule, "a course belongs in a Type", enforced at the three entry points (lister, CSV import, course form) and checked once at publish.
- Existing data is never moved for the user; it is flagged.

**Non-Goals:**
- Auto-creating "General" types (the user chose to flag and block instead).
- Changing the storage key or migrating saved data.

## Decisions

### D1: `noType` is a check, computed like `noFolder`
In `checks()`, a course whose placement has a valid subject but no `typeId` goes into a new `noType` list, not `unpublished` / `hiddenBy`. Its subject still counts as used, so the subject isn't reported empty. `publishCatalogue` refuses while `noFolder` or `noType` is non-empty. The check bar adds a "N not in a type" chip, and the publish dialog's blocking list shows both kinds.

*Alternative:* fold it into `noFolder`. It's rejected because the two have different causes and wording ("deleted folder" vs "never sorted into a type").

### D2: Placement API takes a type
- `assignTo(ids, catId, subId, typeId)`: `typeId` becomes required.
- `clearType` is deleted.
- `MoveDialog` lists Types only, labelled "Category / Subject / Type".
- `importCatalogue` skips coded rows without a type; `parseCatalogueCsv` already reports them, as "A course or training needs a type".
- Rows that only name folders (no code) can still create subjects with no types.

### D3: Panel by level
- **Subject:** its types (as now, with "Add type"), then a "Not in a type" list of courses sitting directly in it, each with Move. There's no "Add courses or trainings".
- **Type:** its courses, with "Add courses or trainings" and Move. There's no Remove.
- **Category:** unchanged.
- The "Not in a type" filter in the check bar shows those courses as a list with Move, reusing the "Courses in no folder" list markup.

### D4: Course form gets `typeId`
- `TrainingDraft.typeId: string` (empty by default). `toDraft` copies the course's type; `fromDraft` writes it back as `typeId` (omitted when empty).
- `form.setCategory` clears sub-category and type. A new `setSub` clears the type.
- `basics()` adds `e.typeId = 'Choose a type of this sub-category'` when the type isn't one of the sub-category's types.
- `CourseBasics` adds a third Select, offering the sub-category's active types (plus the current one if inactive, as categories do). When there are none, it's disabled with helper text pointing to the Course & training lister.
- The form reads live folders, as it does for categories.
- `changedFields` labels `typeId` as "type", so the edit history names it.
- With `typeId` on the draft, `store.update`'s "keep the type" fallback stays for safety but no longer decides anything.

### D5: Map marking
`SubjectCard` lists subject-level courses (already, in "Folders + courses") with a "Not in a type" tag instead of the "Not published" note.

## Risks / Trade-offs

- [Most sample courses are flagged at once, so Publish is blocked until HR sorts them] → This is intended (user's choice). The check filter lists them all with Move, so sorting is one dialog per course.
- [Subjects with no types (Strategy, ERP) can't take new courses] → The form says so and points to the lister.
- [A type created in an unpublished draft can't be chosen in the course form] → Publish first. This is recorded in the proposal.
- [Saved drafts of courses with no type] → They save fine ("Save as draft" doesn't validate the step) and are flagged in the lister until a type is chosen.
