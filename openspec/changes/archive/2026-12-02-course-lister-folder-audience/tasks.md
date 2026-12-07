## 1. Rule and data

- [x] 1.1 In `training/types.ts` add `SeenBy { levels: string[]; clusters: string[] }` and an optional `seenBy?: SeenBy` on `Category`, `SubCategory` and `CourseType`. Verify with `npm run check`.
- [x] 1.2 Add `training/seenBy.ts` with `allows`, `pathOf` and `canSee` (design decision 2), plus a `summary(seenBy, levels, clusters)` that returns "Everyone" or "Upper, Mid · all clusters". Verify with self-check asserts in `training/selfcheck.ts`: no limit allows all; levels only; levels and Sales cluster; no level is blocked; a deleted id matches nobody; parent Upper with an open child allows only Upper; an inactive folder blocks. The self-check prints `ok`.
- [x] 1.3 In `store.svelte.ts` add `setSeenBy(catId, subId?, typeId?, seenBy)`, which saves, and drops the field when both lists are empty. Verify with `npm run check`.

## 2. Catalogue

- [x] 2.1 Give `browsable` in `progress/learner.ts` an optional `see` predicate (default: allow), and update its doc comment. Add a self-check assert that a course blocked by `see` is left out. Verify the self-check prints `ok`.
- [x] 2.2 In `learn/courses/+page.svelte`, call `groupStore.ensure()` on mount, build `who` from the level and cluster assignments for `ldRole.personId`, and pass `(t) => canSee(trainingStore.categories, t, who)` to `browsable`. Verify with `npm run check`.

## 3. Course lister UI

- [x] 3.1 In `FolderContents.svelte`, under the folder name, show "Who can see: <summary> · N of M employees" with a Change button, plus a warning line when the folder lists a removed level or cluster. Verify with `npm run check`.
- [x] 3.2 In `FolderContents.svelte`, add the picker `Modal`: Levels and Clusters checkbox groups, boxes greyed out with a note when a parent folder excludes them, removed ids shown as ticked "Removed" boxes, a live "N of M employees" count, and Save (`setSeenBy`) and Cancel. Make sure `groupStore.ensure()` has run. Verify with `npm run check`.
- [x] 3.3 In `FolderTree.svelte`, show a small `Users` icon (aria-label "Limited") on folders with their own `seenBy`. Verify with `npm run check`.

## 4. Check

- [x] 4.1 Run `npm run check` and the self-check, both clean, then ask the user to try in the app: limit a category to Upper and see the count; limit a subject inside it to a cluster and confirm the parent greys out other levels; switch to a learner below that level and confirm the course is gone from Browse; turn off "Show in catalogue" and confirm Browse hides it; clear all limits and confirm "Everyone".
