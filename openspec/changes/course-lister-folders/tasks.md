## 1. Data model

- [x] 1.1 In `training/types.ts`, add `CourseType` and `types` on `SubCategory`, and an optional `typeId` on `TrainingBase`
- [x] 1.2 In `store.svelte.ts`, default a missing `types` array to empty on load, and add `addType`, `renameType`, `toggleType`, `deleteType`, `typeUse`, `assignToType` and `clearType` (duplicate-name and in-use rules as for sub-categories); refuse deleting a category or sub-category that still has types
- [x] 1.3 In `seed.ts`, add a few sample types and assign some seeded trainings so the demo shows a populated tree

## 2. Course lister tab

- [x] 2.1 Add the "Course lister" tab to the Training Needs page (`needs/+page.svelte`) and create `CourseListerTab.svelte` with the two-pane layout
- [x] 2.2 Create `FolderTree.svelte`: Category, Subject, Type and Unsorted nodes with counts, expand/collapse transition, keyboard support, and inline add, rename, activate and delete
- [x] 2.3 Create `FolderContents.svelte`: the selected folder's courses and trainings with Remove and Move to, and an Assign picker with search

## 3. Polish

- [x] 3.1 Empty states ("+ Assign" on an empty Type), error messages, reduced-motion handling and dark-mode check

## 4. Verify

- [ ] 4.1 Run `npm run check` and ask the user to try adding folders, assigning, moving and removing items, and confirming those trainings show the same category and subject elsewhere
