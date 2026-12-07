## 1. Inline Who can see

- [x] 1.1 In `FolderContents.svelte`, change `flip` to save each tick through `store.setSeenBy`, building on `here.seenBy` (design D1). Delete `pick`, `picking`, `openPick`, `savePick` and the "Who can see" `Modal`. Verify that `npm run check` passes and no reference to `openPick` or `savePick` remains (`grep`).
- [x] 1.2 Render the Who can see section in the panel (design D2):
  - a header with the summary and "N of M employees";
  - level toggle chips;
  - a cluster search with a 2-column tick list that scrolls inside the section;
  - "Clear: everyone", shown only while something is ticked;
  - blocked options greyed with "Not allowed by …" (design D3);
  - removed options with the "Untick it to clear it" warning.

  Reset the cluster search when the folder changes. Verify that `npm run check` passes.
- [x] 1.3 Run `npm run check` (0 errors, 0 warnings), then ask the user to check these in the browser:
  - Ticking updates the summary, the count and the map marker.
  - The draft banner appears after the first tick.
  - Clear: everyone resets the audience.
  - Blocked and removed options behave as specified.
  - No dialog opens for Who can see.
