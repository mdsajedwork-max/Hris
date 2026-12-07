## 1. Fix stale steps

- [x] 1.1 Add `data-guide="decision-notice"` to the notice list in `MineSummary.svelte` and point the act 3 "employee is told" step at `learn/mdp`; run `npm run check`
- [x] 1.2 Reword the act 6 "My MDPs" step, the Team steps (acts 3 and 6) and the employee and supervisor cards in `steps.ts`, English and Bangla; no text names "Team MDPs" or "My MDP" as a menu item; run `npm run check`

## 2. New step

- [x] 2.1 Add the act 2 "Your MDP at a glance" step (`go: learn/mdp`, `target: mdp-list`) with English and Bangla text; run `npm run check` and the guide asserts in `selfcheck.ts` for step counts, updating any that change

## 3. Confirm

- [ ] 3.1 Ask the user to play the guide from the dev simulator and check acts 2, 3 and 6 (no self-testing in the browser)
