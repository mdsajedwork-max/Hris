## Why

Admins can maintain Categories and Sub-categories in Training Settings, and each training stores one `categoryId` and `subCategoryId`, but there is no way to see the catalogue as a folder structure, no level for course types, and no simple place to assign existing courses and trainings into it. Admins want to organise the catalogue like nested folders: Category, then Subject, then Type, with courses and trainings placed inside.

## What Changes

- Add a **Course lister** tab to the Training Needs page, next to Levels and Clusters.
- The tab shows a collapsible folder tree on the left (Category > Subject > Type) with counts, and the selected folder's contents on the right.
- Admins can add, rename, activate/deactivate and delete folders at each level. "Subject" is the existing sub-category; **Type** is a new third level under each subject.
- Admins can assign existing courses (e-learning) and trainings (live) to a Type folder ("Assign" with search), remove them, or move them to another folder. A training lives in exactly one folder.
- Assigning a training sets its category, subject and type from the folder, so existing filters and reports stay consistent.
- Trainings that do not yet belong to a Type remain visible in an "Unsorted" view of their subject, so nothing disappears.
- Subtle motion only (folder expand/collapse, live counts); reduced motion respected. No new dependencies.

## Capabilities

### New Capabilities
- `course-lister`: A folder-style catalogue organiser (Category > Subject > Type) for assigning courses and trainings.

### Modified Capabilities

## Impact

- `src/lib/data/learning-development/training/types.ts`: add course types to a sub-category and an optional `typeId` on a training.
- `src/lib/data/learning-development/training/store.svelte.ts`: type add/rename/toggle/delete and assign/move methods; persisted in the existing local storage record (older saved data keeps working).
- `src/lib/data/learning-development/training/seed.ts`: a few sample types for the demo data.
- `src/routes/learning-development/needs/+page.svelte`: new tab.
- New components under `src/lib/components/learning-development/` (the tab, tree, folder contents and assign picker).
- Category and Sub-category management in the existing Categories tab is unchanged.
