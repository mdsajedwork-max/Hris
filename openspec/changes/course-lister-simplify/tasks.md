## 1. Store

- [x] 1.1 Rename `assignToType` to `assignTo(ids, catId, subId, typeId?)` in `store.svelte.ts`: with no type, set category and subject and clear `typeId`; with a type, keep today's check that the type exists. Update the doc comment on `clearType` ("stays in its subject"). Verify with `npm run check` (both callers in `FolderContents.svelte` updated, no type errors).

## 2. Page (bugs B1, B2 and the focused layout)

- [x] 2.1 In `needs/+page.svelte`, set the tab badge count per tab (levels, clusters, `trainingStore.trainings.length` for the lister). Verify by reading the code: the lister no longer falls through to the clusters count.
- [x] 2.2 When `tab === 'lister'`, do not render `AmberPanel` or "Reset to sample groups", and use a single-column grid. Verify by reading the code: the Levels and Clusters tabs still render both.

## 3. Tree

- [x] 3.1 In `FolderTree.svelte`, make clicking a name select and expand the folder (category and subject rows; the chevron still only toggles), raise row height by one step, and render counts as "N courses" / "1 course". Verify with `npm run check`.

## 4. Folder contents

- [x] 4.1 Remove the duplicate "Course lister" header and the root category list. With no folder selected, show one prompt to pick a category or add one. Verify with `npm run check`.
- [x] 4.2 Replace the always-on name input with a heading plus a **Rename** button that opens an inline field with Save and Cancel (Escape cancels). Relabel the toggle "Show in catalogue". Verify with `npm run check`.
- [x] 4.3 Make Delete a labelled button. If the folder holds courses, show "Holds N courses; move them first". Otherwise `confirm()` with a message naming the folder and its empty sub-folders, and delete only on OK. Verify by reading the code: no delete path skips the confirm.
- [x] 4.4 Move the add-folder form under the list behind an "Add category / subject / type" button; it collapses after a successful add or on Escape. Verify with `npm run check`.
- [x] 4.5 Show a Subject's courses as its own course list (drop "Unsorted"), and show **Add courses** on both Subjects and Types, calling `assignTo` with or without a type. Verify with `npm run check`.
- [x] 4.6 Replace the per-row "Move to…" select with a **Move** button that opens a second `Modal`: a search box, then every Subject and Type with its path, current folder marked; picking one calls `assignTo` and closes. Verify with `npm run check`.
- [x] 4.7 Apply plain wording: "Add courses", "courses" for counts, and rewrite "sub-category" to "subject" in messages shown by the lister's `run()`. Verify with a search: no "Assign", "item", "Unsorted" or "sub-category" text left in the three lister components.

## 5. Check

- [x] 5.1 Run `npm run check` with no new errors, then ask the user to try in the app: the tab badge, adding and renaming folders, deleting an empty folder and a folder with courses, adding courses to a Subject and a Type, Move with search, and switching to Levels and Clusters to confirm the panel and reset still show there.
