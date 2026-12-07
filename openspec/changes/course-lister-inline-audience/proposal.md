## Why

In the Course & training lister, "Who can see" is set in a dialog that opens on top of the folder's side panel. The panel has plenty of empty space, so the extra layer only adds clicks. Since course-lister-review-publish, every edit goes to a draft that only goes live on Publish changes, so a separate Save / Cancel step adds little.

## What Changes

- The folder side panel shows a **Who can see** section with the picker built in: level toggle chips, a searchable list of clusters, and the live "N of M employees" count in the section header.
- **Each tick saves to the draft at once.** There is no Save or Cancel, and no Change button. Nothing goes live until Publish changes, and Discard undoes it.
- A **Clear: everyone** action unticks everything in one click.
- Options the folders above rule out stay greyed with "Not allowed by …". Levels or clusters that were deleted still show as "Removed level" / "Removed cluster", and unticking one clears it.
- **Removed:** the "Who can see" dialog, its Change button, and its Save / Cancel.
- Add courses or trainings, and Move, stay as dialogs.

## Capabilities

### New Capabilities

### Modified Capabilities
- `course-lister`: "Setting who can see" — the audience is set inline in the edit panel, each tick saves to the draft, and the live count is shown beside the choices.

## Impact

- `src/lib/components/learning-development/FolderContents.svelte`: the audience picker moves from its `Modal` into the panel body. `openPick`, `savePick` and the `pick` copy go away; ticks call `store.setSeenBy` directly.
- No store, data or dependency changes. `setSeenBy` already writes to the draft.
- **Ordering:** this modifies the "Setting who can see" requirement as rewritten by `course-lister-review-publish`. Archive that change, and the changes it depends on, before this one.
