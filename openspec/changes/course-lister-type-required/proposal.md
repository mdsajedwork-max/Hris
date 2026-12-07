## Why

HR want every course and training to sit in a Type, the third folder level (Category > Subject > Type), so the catalogue is sorted all the way down. Today a Type is optional: courses can sit directly in a Subject, and the course form never asks for one. In the sample data only 2 of about 25 courses have a type.

## What Changes

- **BREAKING:** courses and trainings live only in a **Type**. A Subject holds types, not courses.
- In the folder side panel:
  - A Subject shows its types with "Add type". It no longer offers "Add courses or trainings".
  - A Type shows its courses and trainings, with "Add courses or trainings" and Move.
- **Remove** (take out of a type) goes away, because it would leave a course with no type.
- Move and CSV import only accept a Type as the destination. A CSV row with a code but no type is reported, not applied.
- **Not in a type:** courses that sit directly in a subject (most existing ones) are not moved automatically.
  - A new check, "N not in a type", lists them, and the map marks them "Not in a type".
  - They **block Publish changes**, like courses in no folder, until HR moves each one into a type.
- **Course form:** after Category and Sub-category, a required **Type** select, offering only that sub-category's live types. Changing the sub-category clears the type. A sub-category with no live type says so and points to the Course & training lister.
- Subjects with no types (Strategy, ERP in the sample data) stay valid folders; they just can't hold courses until a type is added.

**Defaults chosen (recorded as assumptions):** blocking, rather than auto-moving to a "General" type (chosen by the user). The form offers only live types, so a type added in an unpublished draft can't be picked until it is published.

## Capabilities

### New Capabilities

### Modified Capabilities
- `course-lister`: "Assign and move items" (types only, no Remove), "Nothing is lost" (subject-level courses flagged, not hidden), "Review before publishing" (new "not in a type" check) and "Publish changes" (blocked by courses not in a type).
- `ld-training-planning`: "E-learning course fields" and "Instructor-led training fields and session plan" add a required type that belongs to the chosen sub-category.

## Impact

- `training/catalogueDraft.ts`:
  - `checks` gains `noType`.
  - `parseCatalogueCsv` requires a type for coded rows.
  - `catalogueCsv` keeps exporting subject-level courses so nothing is lost.
- `training/store.svelte.ts`:
  - `assignTo` needs a type, and `clearType` is removed.
  - `publishCatalogue` refuses while `noType` is not empty.
  - `importCatalogue` places only into types.
- `training/draft.ts`, `form.svelte.ts`, `validation.ts`, `form/CourseBasics.svelte`: a `typeId` on the form draft, a Type select, "type follows sub-category", and validation.
- `FolderContents.svelte`, `lister/MoveDialog.svelte`, `lister/SubjectCard.svelte`, `lister/CheckBar.svelte`, `lister/PublishDialog.svelte`, `CourseListerTab.svelte`: lister UI for types-only placement and the new check.
- No new dependencies, and no storage key change: existing data loads and is flagged.
- **Ordering:** modifies requirements that exist only in unarchived changes. Archive `ld-create-plan-training`, the course-lister changes and `course-lister-review-publish` first.
