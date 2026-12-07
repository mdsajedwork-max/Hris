## Why

Submitting the resignation form navigates to a different route, so the form disappears and the tracker appears fully formed. It feels like a page snap, and the hero animation has to restart on the new page. The user wants submit to feel like one continuous page: the hero stays, animates, and the content below it changes smoothly.

## What Changes

- On a valid Submit, the form page stays mounted and swaps its own content to the tracker in place, instead of navigating:
  1. The page eases to the top if scrolled.
  2. The form body slides up and fades out under the hero (the hero sits on a higher layer, as it already overlaps the body).
  3. The hero flood animation runs, and its headline and text swap to the tracker's headline as the front passes the text.
  4. The tracker body unrolls downward from under the hero like paper.
  5. The hero ripple recedes to its normal state (or green if the stage warrants it).
- The tracker's hero content and body become two reusable components, used by the tracker page as before and by the form page after a submit. No duplicated markup.
- The address bar switches to the tracker URL without navigating (history replaced), so reload lands on the tracker and Back leaves the flow instead of reopening the form.
- Focus moves to the tracker heading and a short status announcement is made. Reduced motion swaps content instantly.
- The tracker page's own arrival animation is no longer used for this path, so the `celebrate` arrival flag is removed.
- Not changed: overview -> form and tracker -> form (Update request) keep their normal page navigation.

## Capabilities

### New Capabilities
- `submit-to-tracker-transition`: The in-place choreography from form submit to tracker, its history and focus behaviour, and reduced-motion fallback.

### Modified Capabilities

## Impact

- Edit: `src/lib/components/self-exit/Tracker.svelte` (split into `TrackerHero` and `TrackerBody`; remove the arrival animation and `celebrate` use)
- New: `src/lib/components/self-exit/TrackerHero.svelte`, `TrackerBody.svelte`
- Edit: `src/routes/offboarding-management/self-exit-process/apply/+page.svelte` (phase state machine, persistent hero, body swap transitions, URL replace)
- Edit: `src/lib/data/exitRequest.svelte.ts` (remove `celebrate`), `src/routes/offboarding-management/self-exit-process/+page.svelte` (uses the split components)
- Supersedes the arrival-animation part of `hero-submit-flood-animation`; no new dependencies.
