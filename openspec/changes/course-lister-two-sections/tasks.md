## 1. Tree state

- [x] 1.1 In `FolderTree.svelte`, turn the private `open` record into a `$bindable({})` prop, with no other behaviour change. Verify with `npm run check`.

## 2. Two sections

- [x] 2.1 In `CourseListerTab.svelte`, build Section 1: a compact card with the title and description on the left and a "New category" field with Add on the right (it wraps on narrow screens). It shows its own error, clears on success, then selects and opens the new category (`store.categories.at(-1)`). Verify with `npm run check`.
- [x] 2.2 In `CourseListerTab.svelte`, build Section 2: one card with a "Your categories" header, totals ("N categories, N courses"), an Expand all / Collapse all button bound to the tree's `open` (categories and subjects; the label follows the state), and the tree and contents grid at `lg:grid-cols-[340px_1fr]`. Verify with `npm run check`.

## 3. Contents pane

- [x] 3.1 In `FolderContents.svelte`, show the add-folder block only for a selected category or subject, and change the empty-state text to "Pick a category on the left to see its subjects and courses." Verify by reading the code: no add-category path is left in the contents pane.

## 4. Check

- [x] 4.1 Run `npm run check` with no new errors, then ask the user to try in the app: add a category (it appears selected and open), a duplicate name, Expand all and Collapse all, both sections on a narrow window, and adding a subject from the right pane.
