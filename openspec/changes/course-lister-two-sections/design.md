## Context

`CourseListerTab` wraps a title, then a grid of `FolderTree` (280px, scrolls at 70vh) and `FolderContents`. The tree keeps its open and closed state in a private `open` record. `FolderContents` adds categories only when nothing is selected (its "+ Add category" path). `store.addCategory(name)` returns an error message or nothing, and pushes the new category to the end of `store.categories`. See proposal.md for the why.

## Goals / Non-Goals

**Goals:**
- Two clear sections with the smallest edit to the three existing components.

**Non-Goals:**
- No store or data changes, no new components, no change to subject, type or course actions.
- No saving of expand state between visits.

## Decisions

**1. The add-category form lives in `CourseListerTab`.**
It reuses `FIELD` and `Button`, like the other add forms. On success it selects the new category with `sel = { cat: store.categories.at(-1).id }` and opens it in the tree. *Alternative:* return the new id from `addCategory`, which would change a store method shared with Training Settings for no gain; `at(-1)` is exact because `addCategory` always pushes.

**2. Tree open state is lifted with `$bindable`.**
`FolderTree` takes `open = $bindable({})` instead of a private `$state`. The tab owns it, so "Expand all" sets every category and subject id to true, "Collapse all" sets it to `{}`, and adding a category sets its id to true. The button reads "Collapse all" when every category is open. *Alternative:* an exported `expandAll()` function on the component, which is more ceremony than a bound record.

**3. Layout.**
Section 1 is a bordered card with `flex flex-wrap items-center justify-between`: the title and description on the left, and the form on the right (it wraps under on narrow screens). Section 2 is one bordered card. Its header row holds "Your categories", the totals and the Expand button. Inside it, the grid is `lg:grid-cols-[340px_1fr]`, and the tree keeps its own scroll at 70vh.

**4. FolderContents drops only the root add path.**
The add-folder block shows for `cat` and `sub` only, and the empty-state text becomes "Pick a category on the left to see its subjects and courses."

## Risks / Trade-offs

- [Expand all on a large catalogue makes a long tree] → The tree already scrolls inside its card, and Collapse all is one click away.
- [`at(-1)` would break if `addCategory` ever sorted or inserted] → A comment at the call site names that assumption.
