Order: every task leaves `npm run check` and the self-check green.

## 1. Engine

- [x] 1.1 Add `sample.ts` `resetLdSample()` and use it in the dev simulator's Reset (design 1). Verify `npm run check` passes.
- [x] 1.2 Add `guide/steps.ts` and `guide/guide.svelte.ts` (design 2, 5, 7): the context builder, act cards, the role mapping, actions 1–7, start, next, back, end with reset and restore, and the `seen` flag. Verify with self-check asserts in the SSR stub that running actions 1–7 in order on the sample makes the employee's line Enrolled after action 6 and Completed after action 7, and that `resetLdSample()` brings back a published cycle whose employee has a Draft MDP.

## 2. UI

- [x] 2.1 Add `guide/GuideOverlay.svelte` (design 4): dim, spotlight with blue ring, white bubble with black text, act chip and counter, Back, Skip, blue button with the action label, errors, keys, focus trap, docking on narrow screens. Mount it in the L&D layout with the first-visit start. Verify `npm run check` passes.
- [x] 2.2 Add the `data-guide` markers (design 3) and a Play guide button in LdDevSimulator. Verify `npm run check` passes.

## 3. Checks

- [x] 3.1 Run `npm run check` and the self-check (temporary `.selfcheck-run.mjs`, deleted afterwards). Both must pass with no warnings.
- [x] 3.2 Browser check by the user:
  - clear the site's local storage, open L&D, and see the guide start;
  - walk all acts and see each role switch card and each action's result;
  - press Skip midway and see the data reset and your role restored;
  - use Play guide from the simulator;
  - check Esc and the arrow keys, dark mode, and a narrow window.
