## 1. Summary component

- [x] 1.1 Create `MineSummary.svelte`: header strip (cycle, status, days left, one action) and category rows using the editor's range, count and title logic; run `npm run check`
- [x] 1.2 Add the notice line (from `decisionNotices`) and the Earlier list, each rendered only when it has data; run `npm run check`

## 2. Wire into the page

- [x] 2.1 In `mdp/+page.svelte`, replace the Mine card grid and the standalone Start/Continue button with `MineSummary`, keeping `gateText` alone for the cannot-start states; run `npm run check`
- [ ] 2.2 Check the states against the spec (not started, draft, returned, submitted, approved, no cycle) by reading the rendered conditions, then ask the user to refresh and look at each (no self-testing in the browser)
