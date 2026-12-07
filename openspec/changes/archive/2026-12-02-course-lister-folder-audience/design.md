## Context

- Folders are `Category > SubCategory > CourseType` in `trainingStore.categories` (`training/types.ts`), saved under `ld-training-v16`. Each folder has `active`, but nothing reads it on the learner side.
- Levels and clusters live in `groupStore` (`tna/groups.svelte.ts`, its own storage key, loaded by `ensure()`). `levelAssignment.byEmployee` and `clusterAssignment.byEmployee` map an employee id to `{ group }`. For clusters, `group` is the first match, the cluster the Clusters tab counts.
- The learner's Browse list is a single pure function, `browsable(trainings, personId, today)` in `progress/learner.ts`. It is used only by `learn/courses/+page.svelte` and covered in `training/selfcheck.ts`. A course page for a person who isn't enrolled already says "You are not enrolled", so Browse is the only place to gate.
- `types.ts` already has an `Audience` type (the People step of a training), so the new field needs a different name.

## Goals / Non-Goals

**Goals:**
- One pure rule that the Browse list, the header count and the picker all use.
- Keep the two stores independent: the rule takes plain data, and neither store imports the other.

**Non-Goals:**
- No change to enrolment, mandatory courses, invitations or the course-level organisation `visibility`.
- No audience on individual courses, only on folders.
- No server-side enforcement (the app is client-side mock data).

## Decisions

**1. Field: `seenBy?: { levels: string[]; clusters: string[] }` on all three folder types.**
It's absent when there's no limit, so older saved data means everyone with no migration, and the storage key doesn't change. It's named `seenBy` to avoid clashing with the training `Audience`. *Alternative:* a separate `folderId -> audience` map, which would add a second structure to keep in sync on delete.

**2. Pure rule in a new `training/seenBy.ts`.**
```ts
type Who = { level: string | null; cluster: string | null };
allows(s: SeenBy | undefined, who: Who): boolean   // empty list = no limit on that part
pathOf(categories, t): Folder[]                     // [category, subject, type?]
canSee(categories, t, who): boolean                 // every folder on the path is active and allows who
```
Deleted ids need no special code: an id nobody holds matches nobody, so the folder can't open to everyone. *Alternative:* clean up folder lists when a level or cluster is deleted, which means one store writing to the other and could silently turn "nobody" into "everyone".

**3. `browsable` takes an optional predicate.**
`browsable(trainings, personId, today, see = () => true)`. The existing selfcheck call keeps working. The learner page passes `(t) => canSee(trainingStore.categories, t, who)`. `who` comes from `groupStore`'s two assignments for `ldRole.personId`, and the page calls `groupStore.ensure()` in `onMount`, like the Training Needs page does. *Alternative:* pass categories and `who` into `browsable`, which ties the progress module to folder internals.

**4. Count = employees allowed by the whole path.**
`EMPLOYEES.filter((e) => every folder on the path allows who(e))`. It runs over the employee master in memory, which is fine at the current size. The picker reuses it with the draft limit swapped in for the selected folder, so the count updates as HR ticks boxes.

**5. Picker: one `Modal` in `FolderContents`, two checkbox groups.**
Levels come from `groupStore.levels` and clusters from `groupStore.clusters`. A box is disabled when a parent folder limits that part and doesn't include the id, with a note naming the parent. Ids no longer in the lists (deleted) appear as ticked "Removed level" or "Removed cluster" boxes that HR can untick. Save writes through a new store method, `setSeenBy(catId, subId?, typeId?, seenBy)`, which drops the field when both lists are empty. *Alternative:* chip inputs, which are harder for non-technical HR than plain checkboxes.

**6. Header row and tree marker.**
`FolderContents` shows "Who can see: <summary> · N of M employees [Change]" under the folder name, and a warning line when a removed id is still listed. `FolderTree` shows a small lucide `Users` icon (with an aria-label of "Limited") on folders with their own `seenBy`.

## Risks / Trade-offs

- [A child keeps an old tick that a parent later excludes] → It has no effect, because narrowing intersects the path. The picker shows that tick greyed out, and HR can clear it.
- [People without a level or cluster lose access to limited folders] → This is intended. The Needs-attention panel already lists them, and the header count shows the reach.
- [Assumption: narrowing, not override, was not explicitly confirmed] → It's recorded in the proposal. Switching to override would only change `canSee` (nearest limited folder wins) and the picker's disabled state.
- [The group store isn't loaded yet on first render of Browse] → It starts with the seed levels and clusters, and the derived list updates once `ensure()` runs.

## Migration Plan

None. The `seenBy` field is optional, and existing folders have none. To roll back, remove the field use and the predicate argument; saved `seenBy` values are simply ignored.
