## Context

The Course lister is three components (`CourseListerTab`, `FolderTree`, `FolderContents`) on the Training Needs page, backed by `trainingStore`. Every training has a `categoryId` and `subCategoryId`. The `typeId` is optional, so courses without a type already exist; today they show as "Unsorted". Some store methods are shared with Training Settings' `CategoriesTab` and `LibraryCategories`: `deleteCategory`, `deleteSub`, and the duplicate-name and "in use" messages that say "sub-category". The codebase asks for confirmation with the native `confirm()` (see the page's reset).

## Goals / Non-Goals

**Goals:**
- Make every spec scenario pass with the smallest diff in the three lister components and the page, plus one store method.
- Leave Training Settings and Library behaviour and wording exactly as they are.

**Non-Goals:**
- No new UI primitives, no shared confirm-dialog component, no tree keyboard rework beyond what exists.
- No change to the data model or saved data.

## Decisions

**1. File courses into a Subject: widen the existing method, don't add a second one.**
`assignToType(ids, cat, sub, type)` becomes `assignTo(ids, cat, sub, type?)`. With no type it sets the category and subject and clears `typeId`. One method serves Add courses (Subject or Type) and Move. *Alternative:* a separate `assignToSub`, which would duplicate the loop and the timestamp handling. Rename the two callers.

**2. Lister wording stays in the lister.**
The store's messages are shared with Training Settings, which still says "sub-category". The lister's `run()` rewrites `sub-category` to `subject` in any message it shows. *Alternative:* add a label parameter to the store methods, which would change more code for the same result.

**3. Delete: confirm in the lister, keep the store's guard.**
Before calling delete, the lister reads the folder's course count (`categoryUse` / `subUse` / `typeUse`). If the count is above zero, it shows "Holds N courses; move them first" and does not ask. Otherwise it calls `confirm()` with a message naming the folder and its empty sub-folders, and deletes only if HR confirms. The store's own "in use" check stays as the safety net. *Alternative:* a styled Modal, which looks nicer but is a new pattern for one prompt; native `confirm()` matches the page.

**4. Move: reuse the Add courses modal pattern, not a new component.**
The Move dialog is a second `Modal` in `FolderContents`. It has a search field and a list of every Subject and Type built from `store.categories`. Each entry shows its path, with the current folder marked. Clicking an entry moves the course and closes the dialog. *Alternative:* a combobox library, which would add a dependency.

**5. Rename: local edit state.**
`editing` is a boolean with a draft string. Save calls the existing rename methods, and Cancel or Escape discards the draft. This replaces the always-visible `onchange` input.

**6. Add folder: button that reveals the existing form.**
The same `add()` logic, behind an "Add subject" (or category, or type) button shown under the list. The form collapses after a successful add, and Escape collapses it too.

**7. Tree rows: the name button selects and expands; the chevron only toggles.**
`pick()` already sets `open[key] = true`. Type rows have no children. Row height goes up by one padding step, and counts render as `N courses`.

**8. Page: tab-aware chrome.**
On `+page.svelte`, the badge count comes from a small map: levels, clusters, and `trainingStore.trainings.length` for the lister. When `tab === 'lister'`, the `AmberPanel` and the reset button are not rendered, and the grid drops to one column. The hero stays: it describes the page, and the stats are still true.

## Risks / Trade-offs

- [The page hero still shows employee stats above a catalogue tool] → Accepted. Moving the lister off this page belongs to the deferred "one place for categories" change.
- [Native `confirm()` looks plain] → Same as the existing reset. Revisit if a shared confirm dialog arrives.
- [String rewrite of "sub-category" is brittle if the store's messages change] → It only affects wording, and the worst case is the old word showing.
- [Move dialog lists every Subject and Type; long catalogues mean a long list] → Search filters it, and the current catalogue is small.

## Migration Plan

None. Saved data is unchanged: courses without a type already exist and simply become Subject courses. To roll back, revert the component and page edits and the method rename.
