## Context

See proposal.md for the motivation.

- `trainingStore` (`training/store.svelte.ts`) keeps `categories` (Category > Subject > Type, each with `active` and optional `seenBy`) and `trainings` in one local-storage record. A course's placement lives on the course itself: `categoryId`, `subCategoryId`, `typeId`.
- Folder changes go through store methods (`addCategory`, `renameSub`, `toggleType`, `deleteCategory`, `setSeenBy`, `assignTo`, `clearType`, and so on). They mutate `categories` / `trainings` and save at once. Their only callers are `CategoriesTab.svelte` (Training Settings) and the Course lister components (`CourseListerTab`, `FolderTree`, `FolderContents`). `LibraryCategories` uses the separate library store.
- Readers of live folders: the learner catalogue (`canSee` in `seenBy.ts`), the course form (`CourseBasics`, `validation.ts`), course cards and views, certificates and the plan page. They all read `trainingStore.categories` and the course's own placement fields.
- There is no drawer component. `PeopleDrawer` is built on `Modal`.

## Goals / Non-Goals

**Goals:**
- Live readers keep reading `categories` and the course fields unchanged. The draft is invisible to them.
- The store's folder methods keep their names and error messages, so the edit panel (today's `FolderContents`) changes little.
- The change list and checks are computed by comparing the draft with live data. There's no separate history to keep in sync.

**Non-Goals:**
- Virtualised rendering of the map. The flat card layout is about 7× shorter than an expanded tree. Add windowing only if a real catalogue is slow.
- Locking across browser tabs or users. This is a local-storage demo, so the last save wins, as it does today.

## Decisions

### D1: Draft shape: a full folder copy plus a sparse placement map
```
draft?: {
  categories: Category[];                                   // full copy of live, edited freely
  placements: Record<trainingId, { categoryId; subCategoryId; typeId? }>;  // only courses moved in the draft
}
```
Saved in the same record (`Stored.draft`), so older records load with no draft. The working placement of a course is `draft.placements[t.id] ?? { t.categoryId, t.subCategoryId, t.typeId }`.

*Alternative:* store the draft as a list of operations (rename X, move Y) and replay them. It's rejected because replaying against a live catalogue that changed under it is merge logic, and the confirmed scope excludes merging. A full folder copy plus sparse placements is simpler. It also keeps course-form edits to courses the draft never touched, which the spec requires.

### D2: Folder methods write to the draft; live mutation goes away
Every folder and placement method gets its working set from one private `edit()`. That function creates the draft on first use (`structuredClone` of `$state.snapshot(categories)`, empty placements) and returns it. `addCategory` and the other folder methods mutate `draft.categories`. `assignTo` and `clearType` write `draft.placements` instead of the course. Duplicate-name checks run against the draft's folders.

This is safe because the Course lister becomes the only caller (Training Settings goes view-only, see D7). Nothing else needs a "write live" path.

*Alternative:* add a mode flag (live or draft) to every method. It's rejected because there's only one caller, so there's only one mode.

### D3: Two read surfaces
- Live (unchanged): `categories`, `categoryUse`, `subUse`, `typeUse`, `categoryName`, and so on. Used by Training Settings and every other screen.
- Working (new): `folders` (= `draft?.categories ?? categories`), `placeOf(t)` and `useOf(id)` counted on working placements. Used only by the Course lister. The delete-in-use check in D2 uses `useOf`.

### D4: Pure helpers for the change list and checks
These go in a new module, `training/catalogueDraft.ts`, with no store access, which makes it easy to self-check:
- `changes(live, draft, trainings)`: lists folders added, deleted, renamed, shown or hidden, and with a changed audience (matched by id), and courses whose working placement differs from live. Each entry carries plain words and paths. An empty list means "no changes": the banner says so and Publish is not offered (spec: "Back to no changes").
- `checks(folders, trainings, placeOf)`: returns `noFolder` (the working placement points at a missing category, subject or type), `empty` (subjects and types with zero courses), `unpublished` (status `draft` or `pending`) and `hiddenBy` (a folder on the path has `active` off). Each is returned as a list of ids, so the map can filter by it.

### D5: Publish is one synchronous swap
`publishCatalogue()`:
1. It refuses if `checks(...).noFolder` isn't empty.
2. It sets `categories = draft.categories`.
3. For each id in `placements`, it writes `categoryId`, `subCategoryId` and `typeId` onto the course and sets `updatedBy` / `updatedAt`, as `assignTo` does today.
4. It clears `draft`, then saves once.

`discardCatalogue()` clears `draft` and saves. Placements for courses deleted since the draft started are skipped.

### D6: UI structure
```
CourseListerTab
  toolbar: search | view switch (Folders / Folders + courses) | + Category
  DraftBanner (when draft): "Draft: N changes not live yet"  [Review and publish] [Discard]
  CheckBar: four counts as filter chips, or "All in place"
  map: per category -> sticky heading (+ Subject) + grid of SubjectCard
  FolderPanel (fixed side panel, z-40) -> FolderContents (existing body, reads working data)
  PublishDialog (Modal): change list + checks, Publish disabled while noFolder > 0
```
- `SubjectCard` lists types as lines. In "Folders + courses" view it also lists course titles with a published / not-yet dot.
- The grid is `grid-cols-[repeat(auto-fill,minmax(240px,1fr))]`. Category headings are `sticky top-0`.
- Search and check filters are pure `$derived` filters over `folders`. A folder is kept when it or something below it matches, and its ancestors stay visible.
- `FolderContents` drops its header-row clutter into the panel header. Its existing Add courses, Move and Who-can-see dialogs stay as they are, now reading `folders` / `placeOf`.
- `FolderTree.svelte` is deleted. So are Expand all / Collapse all and the separate "Add a category" section.
- New files go in `components/learning-development/lister/` (`SubjectCard`, `CheckBar`, `DraftBanner`, `PublishDialog`). Each is small, and the folder keeps them apart from the many other L&D components.

*Panel, not `Modal`:* `Modal` closes on Escape from a window-level listener, so the panel's own dialogs (Add courses, Move, Who can see) would close the panel with them. The panel is a fixed side panel under the dialogs (z-40 vs z-50). It closes on Escape only when no dialog is open and focus is not in a text field. The Move dialog moves to `lister/MoveDialog.svelte` so the "Courses in no folder" list can use it too.

### D7: Training Settings goes view-only
`CategoriesTab.svelte` keeps its list (names, active badges, live use counts) and removes the add, rename, toggle and delete controls. It adds "Edit in Course lister", which links to `/learning-development/needs?tab=lister`, and a note when `trainingStore.draft` exists. The needs page reads `?tab=` on load, following the certificates page pattern.

## Risks / Trade-offs

- [A course is placed by the course form into a live folder that the draft deletes] → It shows under "Courses in no folder" and blocks Publish until it's moved (spec: Publish changes).
- [A course is moved in the draft and also in the course form] → The draft wins. This is shown in the change list before publishing. It's accepted, since there's no merge.
- [A category added in the course form] → Not possible. The form only picks existing folders.
- [A draft left open for a long time drifts from live] → The change list compares against current live data, so what HR reviews is always exactly what Publish will do.
- [Other admins on the same browser share the one draft] → Accepted for the local-storage demo. This is noted in the proposal's assumptions.
- [A large catalogue renders every card at once] → It's flat, light markup. Windowing is deferred (Non-Goals).

## Migration Plan

- There's no storage key bump. `draft` is optional in `Stored`, and records without it load with no draft. `reset()` clears it along with everything else.
- Rollback means reverting the code. A saved `draft` field is ignored by older code, which validates by shape and doesn't reject extra fields.
