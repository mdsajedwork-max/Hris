## Context

See proposal.md for the motivation. In `FolderContents.svelte` today:
- A summary bar with a Change button opens a `Modal`.
- The modal edits a local copy (`pick`), built by `openPick` and written by `savePick` through `store.setSeenBy`.
- `optionsOf`, `blockedBy`, `reachOf` and `removed` already compute everything the picker shows.
- `setSeenBy` writes to the catalogue draft (course-lister-review-publish).

## Goals / Non-Goals

**Goals:**
- Reuse the existing helpers unchanged. Only the place where the picker renders, and how it saves, change.

**Non-Goals:**
- Moving Add courses or trainings, or Move, into the panel (decided during exploration).
- Undo for a single tick. Discard covers the whole draft.

## Decisions

### D1: Ticks write through, with no local copy
`flip(kind, id)` builds the next `SeenBy` from `here.seenBy` and calls `store.setSeenBy(cat, sub, type, next)` at once. `pick`, `picking`, `openPick` and `savePick` are deleted. The section reads `here.seenBy` directly, so the summary, the count and the map marker follow from the store.

*Alternative:* keep `pick` and add a Save button in the panel. It's rejected because the user chose to save each tick, and the draft is already the safety net.

### D2: Layout in the panel
```
Who can see                                     N of M people
<summary>
+-- Levels · 1 picked ------------------------+   grey header strip
| [x] Upper                        12 people  |
|---------------------------------------------|   one row per option,
| [ ] Mid                          20 people  |   divider lines
+---------------------------------------------+
+-- Clusters · 2 picked     [search clusters] -+   search only past 12
| [x] Accounts & Finance            4 people  |
| ...                       scrolls inside    |
+---------------------------------------------+
Nothing picked means everyone.                  [Clear: everyone]
```
- Levels and clusters are each a bordered list in the Rule editor's style: a `bg-surface-alt` header strip with the group name and "· N picked", then one divided row per option with the site's `Checkbox` and that group's people count on the right. Ticked rows are tinted `bg-primary-soft`. This was settled after three browser checks: a boxed card, then chips, then a loose checkbox grid. The user chose tick boxes in tidy rows.
- Blocked and removed options use `Checkbox`'s helper text ("Not allowed by …", "Removed. Untick to clear it").
- The cluster search shows only when there are more than 12 clusters. The list scrolls inside 16rem.
- The search (`clusterQ`) filters only what is listed. It is reset when the selected folder changes, by the same `$effect` that resets the rename and add fields.
- The removed-option warning text changes from "Use Change to clear it" to "Untick it to clear it".

### D3: Disabled options
Blocked options keep the current rule: disabled unless already ticked, so HR can always untick. The "Not allowed by" note shows as the tick box's helper text.

## Risks / Trade-offs

- [Mis-tick goes straight into the draft] → It's visible at once in the summary and count. Unticking reverts it, and nothing is live before Publish changes.
- [Many quick ticks mean many saves] → Each one is a small local-storage write. That's acceptable for this local-storage demo.
