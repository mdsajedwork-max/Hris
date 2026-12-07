## Why

The Course lister tab on Training Needs is hard for non-technical HR to use. It has wrong numbers, the same list shown twice, controls that save silently, a delete with no warning, a three-level drill before a course can be added, and a long "Move to…" dropdown on every row. HR wants a simple, friendly screen. This change fixes the bugs and removes the extra steps without changing the folder model.

## What Changes

**Bugs**
- The Course lister tab badge shows the number of courses, not the number of clusters.
- "Reset to sample groups" is hidden on the Course lister tab, because it only resets levels and clusters.
- Deleting a folder asks for confirmation first. When the folder still has empty sub-folders, the message names them and says they will be deleted too.

**Quick wins**
- Plain words everywhere: "Add courses" (not "Assign"), "courses" (not "items"), "Show in catalogue" (not "Active/Inactive"), and "Subject" in all messages (not "sub-category").
- One header only. With no folder selected, the right pane shows a short "pick a category" prompt instead of repeating the category list from the tree.
- The folder name is a heading with a **Rename** button that opens an inline field with Save and Cancel. It no longer saves silently from an input that looks like a heading. Delete is a labelled button.
- "Add subject / type / category" is a button under the list that opens a small inline field, replacing the always-open form at the top.
- Tree rows: clicking a name selects the folder and expands it. Rows are taller, and each count reads as "N courses".
- The employee "Needs attention" panel is hidden on the Course lister tab, so the tree and contents use the full width.

**Simplifications**
- Courses can sit directly in a Subject. Type becomes an optional extra level. Courses in a Subject are listed as that Subject's courses, not as "Unsorted", and **Add courses** works on both Subjects and Types.
- Each course row has a **Move** button that opens a dialog. HR searches for a Subject or Type by name and picks it. This replaces the long dropdown of every Category / Subject / Type path.

**Out of scope**
- Managing categories in one place. Categories and subjects can be edited in three places today: Training Settings Categories, Library Categories and the Course lister. This will be its own change, because it needs a decision on which screen stays.
- Bulk select and a guided first run. The Add courses dialog already lets HR pick several courses at once.

## Capabilities

### New Capabilities

### Modified Capabilities
- `course-lister`: the tab badge, folder management (rename, delete confirmation, show in catalogue), adding courses at the Subject level, moving with a searchable dialog, Subject courses no longer shown as "Unsorted", and the tab layout (no reset action, no attention panel).

## Impact

- `src/routes/learning-development/needs/+page.svelte`: tab badge count; hide reset and the attention panel on the lister tab.
- `src/lib/components/learning-development/CourseListerTab.svelte`, `FolderTree.svelte`, `FolderContents.svelte`: wording, header, rename and delete controls, add button, tree rows, and the Add courses and Move dialogs.
- `src/lib/data/learning-development/training/store.svelte.ts`: let `assignToType` (or a sibling) file courses into a Subject without a Type, and use "subject" wording in its messages.
- No data migration. Courses without a `typeId` already exist and become Subject courses.
- No new dependencies.
- Depends on `course-lister-folders`, which first defines the `course-lister` capability. Archive that change before this one.
