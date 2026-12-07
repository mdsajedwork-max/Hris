## 1. Split the tracker

- [x] 1.1 Extract `TrackerHero.svelte` (headline, sub, update action, colour states, flood props) and `TrackerBody.svelte` (panel, track, detail, comments, timeline, withdraw) from `Tracker.svelte`; verify `npm run check` passes
- [x] 1.2 Rebuild `Tracker.svelte` from the two parts and confirm the overview route renders the same; remove the arrival animation and the `celebrate` flag from the store

## 2. Handover on the form page

- [x] 2.1 Add a phase state machine (`form -> leaving -> flooding -> entering -> tracker`) to `apply/+page.svelte`, disable Submit after a valid press, and keep the hero card persistent
- [x] 2.2 Run the flood tween (about 1.2s), swap the hero content to the tracker headline once the front passes the text, and recede the flood at the end; verify `npm run check` passes
- [x] 2.3 Slide the form body up and out under the hero, and unroll the tracker body downward from under it (custom height + drift + fade transition, about 550ms)

## 3. Navigation and accessibility

- [x] 3.1 Scroll smoothly to the top first when scrolled, replace the URL with the tracker route after the swap, and make sure Back leaves the flow
- [x] 3.2 Move focus to the tracker heading, add the status announcement, and swap instantly under reduced motion; verify `npm run check` shows 0 errors

## 4. Verification

- [ ] 4.1 Ask the user to review visually (normal submit, resubmit after a fix, scrolled submit, mobile, dark mode, Back and reload); the assistant does not browser-test
