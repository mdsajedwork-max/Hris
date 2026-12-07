## Context

Training Settings (`TrainingSettings.svelte`) has two tabs, Categories (`CategoriesTab`) and Trainers. The taxonomy is two levels: `Category { id, name, active, subs: SubCategory[] }` with `SubCategory { id, name, active }`. Every training (`TrainingBase`) has `categoryId` and `subCategoryId`. `trainingStore` (`store.svelte.ts`) holds trainings and categories in local storage, with methods such as `addSub`, `renameSub`, `toggleSub`, `deleteSub`, `categoryUse`, `subUse`; saved data is validated by shape on load and seeded when missing. Sub-category deletion is blocked while trainings use it.

## Goals / Non-Goals

**Goals:**
- A folder-style organiser (Category > Subject > Type) with assignment of existing courses and trainings.
- Backward compatible with saved data and every existing screen that reads category and sub-category.

**Non-Goals:**
- Replacing the Categories tab (it stays the place for category and sub-category rules and certificate design).
- Learner-facing browsing by folder, bulk import, or putting one training in several folders.
- A real backend; storage stays local.

## Decisions

### Decision 1: Type is a third level under Subject
Add `types: CourseType[]` to `SubCategory` (`{ id, name, active }`) and an optional `typeId` to `TrainingBase`. "Subject" in the UI is the existing sub-category, so no renaming of stored fields. Optional `typeId` keeps all existing trainings valid; on load, a missing `types` array on a sub-category is treated as empty.

### Decision 2: One folder per training
A training has one `categoryId`, `subCategoryId` and `typeId`. Assigning or moving sets all three from the target Type folder; removing from a Type clears `typeId` only (the training stays in its Subject as unsorted). This avoids duplicated links and keeps filters and reports unchanged.

### Decision 3: Store methods mirror the existing ones
Add `addType`, `renameType`, `toggleType`, `deleteType` (refused while it holds items), `typeUse`, and `assignToType(trainingIds, catId, subId, typeId)` and `clearType(trainingId)` in `store.svelte.ts`, with the same duplicate-name rule (`sameName`) and message style as sub-categories. Deleting a sub-category or category with types is refused with a message naming what remains.

### Decision 4: UI components
`CourseListerTab.svelte` lays out a two-pane view. `FolderTree.svelte` renders Category, Subject, Type, and an Unsorted node per Subject, each with counts, expand and collapse (CSS height/opacity transition), keyboard support (arrow keys, Enter) and inline add, rename and delete. `FolderContents.svelte` lists the selected folder's items (title, code, kind, status) with Remove and Move to, and an Assign button that opens a search picker (reusing the module's `Modal` with `reveal="dots"`) listing unassigned or elsewhere-assigned trainings. Drag and drop is left out of this change; "Move to" covers moving.

### Decision 5: Placement
A third tab "Course lister" on the Training Needs page (`needs/+page.svelte`) after Levels and Clusters, reusing that page's tab styling. (Initially placed in Training Settings; moved here at the user's request.)

## Risks / Trade-offs

- Existing local-storage data has no types; handled by defaults on load. A trainings' `typeId` pointing at a deleted type is guarded against by blocking deletion while in use.
- Moving an item between Subjects changes its `subCategoryId`, which affects certificate defaults from the Category; the move confirms nothing extra, but the contents list shows the new folder immediately.
- Deep trees in Training Settings could grow long; the tree scrolls independently from the contents pane.
- "Subject" is a UI name for the existing sub-category; the Categories tab still says "sub-category", so labels should be aligned in a later change if needed.
