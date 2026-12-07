## Why

HR wants to control who can find courses in the catalogue by folder. For example, Leadership is for Upper and Mid levels only, and Export courses are for the Export cluster. Today every published optional course is shown to every employee. The "Show in catalogue" switch on folders exists, but nothing checks it. Levels and clusters already exist on the same Training Needs page, so folders can reuse them.

## What Changes

- Every folder in "Your categories" (category, subject or type) gets a **Who can see** setting: levels (Upper, Mid, Low, …) and clusters, picked with checkboxes.
- **Nothing ticked means everyone.** A folder with no limits is visible to every employee, which is today's behaviour, so existing folders don't change.
- **Inside one folder:** a person must be in any ticked level **and** in any ticked cluster. An empty list puts no limit on that part.
- **Down the path, sub-folders can only narrow.** A person sees a course only if every folder above it allows them (category, then subject, then type). In a sub-folder's picker, levels and clusters its parents exclude are greyed out.
- The folder header shows a plain summary ("Upper, Mid · all clusters") and how many employees can see courses in the folder. Limited folders get a small icon in the tree.
- **The catalogue enforces it.** The learner's Browse list only shows courses whose folders allow that person. Folders with "Show in catalogue" turned off are hidden from Browse too, which fixes the switch that did nothing.
- **What it doesn't affect:** courses a person is already in, mandatory courses and invitations. Only browsing for optional courses changes.

**Assumptions from exploration (the user can overturn them):**
- Sub-folders narrow and never widen. This was recommended and not explicitly confirmed.
- Cluster membership is the employee's own cluster, the first matching one, as counted on the Clusters tab.
- Employees with no level, or no cluster, can't see folders limited on that part.
- A limit that only names deleted levels or clusters matches nobody, and the folder shows a warning. It never opens up to everyone.

## Capabilities

### New Capabilities

### Modified Capabilities
- `course-lister`: a "Who can see" setting on every folder, its summary, count and tree marker, narrowing down the path, and the learner's Browse list respecting folder audiences and hidden folders. The Browse rule lives here because it is defined by folders; no other capability is in `openspec/specs/` yet.

## Impact

- `src/lib/data/learning-development/training/types.ts`: optional `audience?: { levels: string[]; clusters: string[] }` on `Category`, `SubCategory` and `CourseType`.
- `src/lib/data/learning-development/training/store.svelte.ts`: a method to set a folder's audience; older saved data has none, which means everyone.
- New pure helper (beside `progress/learner.ts`) that decides whether a person may see a course's folders, used by `browsable()`.
- `src/routes/learning-development/learn/courses/+page.svelte`: pass the person's level and cluster to `browsable()` and make sure the group store is loaded.
- `src/lib/components/learning-development/FolderContents.svelte` and `FolderTree.svelte`: the Who can see row, picker dialog, count and tree marker.
- `src/lib/data/learning-development/training/selfcheck.ts`: cases for the rule.
- No new dependencies. Archive this after `course-lister-folders`, `course-lister-simplify` and `course-lister-two-sections`.
