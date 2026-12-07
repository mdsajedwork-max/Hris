## 1. Menu and routing

- [x] 1.1 In `menu.ts`, replace My MDP and Team MDPs with one `MDP` item at `learn/mdp`; run `npm run check`
- [x] 1.2 Replace `learn/team/+page.svelte` with a `+page.ts` redirect to `learn/mdp?tab=team` keeping `case` and `cycle`; run `npm run check`

## 2. Merged page

- [x] 2.1 In `learn/mdp/+page.svelte`, add Mine and Team pill tabs in the courses style, Team only when `isSupervisor`, with the waiting count; tab and `?case` ownership rules per the spec; run `npm run check`
- [x] 2.2 Move the Team page content into the Team tab with its stats, and remove `panelTitle`, `panelSub`, `panelFooter` and `panel` from both tabs; run `npm run check`
- [x] 2.3 Show the gate messages (no cycle, not yet, closed, not eligible, unmapped) as a plain message in the Mine body; run `npm run check`

## 3. Links

- [x] 3.1 Update links and text naming My MDP or Team MDPs in `learn/+page.svelte`, `TnaBanner.svelte`, `guide/steps.ts` and `tna/delivery.ts` (and any `learn/team` assert in `selfcheck.ts`); grep finds no `learn/team` link left and `npm run check` passes
- [ ] 3.2 Ask the user to refresh and check both tabs, a non-supervisor, and the old Team MDPs link (no self-testing in the browser)
