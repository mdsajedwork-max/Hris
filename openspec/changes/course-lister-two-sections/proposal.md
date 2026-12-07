## Why

On the Course lister, "Add category" only appears when no folder is selected, so it disappears as soon as HR clicks into a folder. The folder view is also squeezed: the tree is narrow and there's no way to open every folder at once. HR wants the page split in two: a small, always-visible place to add a category, and a larger, fuller view of the categories that already exist.

## What Changes

- **Section 1, Add a category (small):** one compact row with the Course lister title and description on the left and a "New category" field with an Add button on the right. It is always visible and stacks on narrow screens. Errors such as a duplicate name show in this section.
- **After a category is added,** it is selected in the folder view and opened, so HR can add subjects right away.
- **Section 2, Your categories (main):** one card headed "Your categories" with the totals ("N categories, N courses"). Inside, the folder tree is wider (about 340px instead of 280px) and the contents pane sits beside it.
- **Expand all / Collapse all** button in the Section 2 header, which opens or closes every category and subject in the tree.
- **The right pane no longer adds categories.** With nothing selected it only says to pick a category on the left. "Add subject" and "Add type" stay in the right pane for the selected folder.

**Defaults chosen during exploration (recorded as assumptions):** tree width about 340px; the new category is selected automatically; Expand all covers categories and subjects (types have no children).

**Out of scope:** the inline "all folders in one outline" view (option B) and folder cards (option C) that were explored and not chosen.

## Capabilities

### New Capabilities

### Modified Capabilities
- `course-lister`: where categories are added (a dedicated section, not the right pane), what the empty contents pane says, the new category being selected after it is added, and Expand all / Collapse all in the folder view.

## Impact

- `src/lib/components/learning-development/CourseListerTab.svelte`: two-section layout, the add-category form, totals, Expand all, wider tree.
- `src/lib/components/learning-development/FolderTree.svelte`: the tree's open/closed state becomes a bindable prop, so the tab can expand or collapse everything.
- `src/lib/components/learning-development/FolderContents.svelte`: remove the add-category path from the empty state and update its text.
- No store, data or dependency changes.
- Changes requirements that `course-lister-simplify` rewrites. Archive `course-lister-folders`, then `course-lister-simplify`, then this change, in that order.
