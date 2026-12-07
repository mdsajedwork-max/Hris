## Why

The Course lister shows the catalogue as a narrow folder tree beside a mostly empty contents pane. With 3 categories it works. With 10 or more categories, each holding many subjects and types, the tree becomes a long scroll in a 300px strip and nobody can see whether everything is where it was planned. Every edit also goes live at once, so HR cannot arrange the catalogue first and publish it only when they have checked it.

## What Changes

- **Category map replaces the tree.** The full width shows every category as a heading with its subjects as flat cards. Types are plain lines inside a subject card. There is no deep indentation, and category headings stay visible while scrolling.
- **Two views.** "Folders" shows names and course counts for arranging. "Folders + courses" lists every course by name and status inside its folder, for the final check.
- **Search** filters the map by folder or course name.
- **Edit panel.** Clicking a category, subject or type opens a panel with Rename, Show in catalogue, Delete, Who can see, Add subject / type, and the folder's courses with Add courses, Move and Remove. This replaces the side-by-side contents pane.
- **Catalogue draft and Publish changes.** **BREAKING** (behaviour): folder edits and course moves made in the Course lister no longer go live at once. They are kept in a draft until HR clicks **Publish changes**, or are dropped with **Discard**. A banner shows "Draft: N changes not live yet". Learners, reports and every other screen keep seeing the live catalogue until publishing.
- **Review before publishing.** A check bar counts courses in no folder, empty folders, courses not yet published and courses hidden by a folder that is switched off. Clicking a check filters the map. Publishing shows the list of changes since the last publish ("Moved: DPO basics to Compliance / Data Privacy / GDPR", "New subject: Anti-bribery"). Courses in no folder block publishing; the other checks are warnings.
- **One place to edit folders.** **BREAKING**: the Categories tab in Training Settings becomes view-only, with a link to the Course lister. The course form still picks a category and subject from the live folders.
- **Removed:** the folder tree, Expand all / Collapse all, and the separate "Add a category" section (a "+ Category" button sits in the map toolbar).

**Defaults chosen during exploration (recorded as assumptions):**
- The draft starts automatically on the first edit in the Course lister. There is one draft, shared by all admins on this browser, saved with the rest of the training data.
- Publishing replaces the live folders with the draft's and applies only the course moves made in the draft. Course-form edits to other courses are kept.
- If a course moved in the draft is also moved in the course form, the draft's move wins at publishing. The change list shows that move, so HR sees it before publishing.
- The edit panel uses the existing dialog component.

**Out of scope:** Knowledge Library categories (a separate list), merging edits made elsewhere into the draft, more than one draft, publish history and rollback, and per-course publishing (courses keep their own Draft / Published status).

## Capabilities

### New Capabilities

### Modified Capabilities
- `course-lister`: the tab layout (map and views instead of tree), managing folders (edits go to the draft, + Category in the toolbar, edit panel), assigning and moving (moves go to the draft), consistency with the catalogue (after publishing), keyboard use, setting who can see (from the edit panel, in the draft), the learner catalogue reading live folders only, and new requirements for the draft, publishing, review checks and search.
- `ld-training-planning`: Categories and sub-categories become view-only in Training Settings, edited only in the Course lister.

## Impact

- `src/lib/data/learning-development/training/store.svelte.ts`: a saved catalogue draft (folders and course moves); folder and placement methods write to the draft; publish, discard, change list and checks. Older saved data loads with no draft.
- `src/lib/data/learning-development/training/types.ts`: draft and placement types.
- `src/lib/components/learning-development/CourseListerTab.svelte`: rewritten as toolbar, draft banner, check bar and category map.
- `src/lib/components/learning-development/FolderTree.svelte`: removed.
- `src/lib/components/learning-development/FolderContents.svelte`: becomes the edit panel's body and reads the draft.
- New small components for a subject card and the publish dialog, under `src/lib/components/learning-development/lister/`.
- `src/lib/components/learning-development/CategoriesTab.svelte`: view-only with a link to the Course lister.
- `src/routes/learning-development/needs/+page.svelte`: opens the Course lister from `?tab=lister`.
- No new dependencies. Readers of live folders (learner catalogue, course form, course views, certificates) are unchanged.
- **Ordering:** `course-lister` and `ld-training-planning` exist only in unarchived changes. Archive `ld-create-plan-training`, then `course-lister-folders`, `course-lister-simplify`, `course-lister-two-sections` and `course-lister-folder-audience`, in that order, before archiving this change.
