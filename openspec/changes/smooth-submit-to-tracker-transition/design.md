<!-- Replaces the arrival-animation approach of hero-submit-flood-animation -->
## Context

`apply/+page.svelte` renders the form with its own hero and navigates to the overview route on submit. `Tracker.svelte` renders the tracker hero and body, and plays the flood on mount when `exitRequest.celebrate` is set. Because navigation destroys the old page, the hero restarts and nothing can slide between the two. Svelte transitions only operate within one component tree. See proposal.md for scope.

## Goals / Non-Goals

**Goals:** a continuous in-page handover with the hero persisting; no duplication of tracker markup; Back leaves the flow; accessible and reduced-motion safe.

**Non-Goals:** animating overview -> form or tracker -> form; client-side routing changes elsewhere; new dependencies.

## Decisions

- **Form page becomes the host:** after submit the apply page sets `phase` and renders tracker content inside itself. Alternative of a shared layout with keyed children was rejected: outro transitions between routes are unreliable in SvelteKit, whereas one component with `{#if}` blocks gives dependable `out:` and `in:`.
- **Split the tracker:** `TrackerHero` (headline, sub, action, colour states, flood props) and `TrackerBody` (attention panel, stage track, detail, comments, timeline). `Tracker.svelte` becomes `TrackerHero` + tucked grid + `TrackerBody` so the overview route is unchanged.
- **Persistent hero card:** the apply page owns one `Card` with `DotRipple`; its inner content switches between the form headline and `TrackerHeroContent` via a crossfade. Tween `flood` (about 1.2s) and the blue/white/green classes live in the page during the handover.
- **Phase machine:** `form -> leaving -> flooding -> entering -> tracker`. Transitions: the form body uses `out:fly={{ y: -48, duration: 350 }}` plus fade (the hero's higher z-index and the existing `-mt-12` overlap make it read as sliding under). The tracker body uses a custom transition combining `slide` (height from 0) with a 16px downward drift and fade, 550ms `cubicOut`.
- **Timing:** t=0 submit and scroll-to-top; form out 0 to 350ms; flood runs 0 to 1200ms; headline swap when `flood > 0.55`; tracker body enters from about 700ms; flood holds about 600ms, then recedes over 1000ms. Interaction is enabled when the body entry ends.
- **History:** after the swap `replaceState('/offboarding-management/self-exit-process')` from `$app/navigation` (shallow routing) so reload shows the tracker and Back leaves.
- **State not navigation:** the store's `celebrate` flag is deleted; the animation is driven by the page phase, not by tracker mount.
- **Accessibility:** `aria-live="polite"` status text "Your request has been submitted"; focus set to the tracker `h1` with `tabindex="-1"` after entry. Reduced motion detected with `matchMedia`: set `phase = 'tracker'` immediately.
- **Scroll:** `window.scrollTo({ top: 0, behavior: 'smooth' })` then wait about 250ms before starting, only when `scrollY > 8`.

## Risks / Trade-offs

- [Two heights animating at once can cause layout jumps] -> Hero height stays constant between states; only the body animates height, anchored under the hero.
- [Shallow routing mismatch with route params] -> The tracker URL equals the overview route, which already renders the tracker from store state.
- [Hero swaps content mid-flood] -> The swap happens when the text is already inverted, using a short crossfade to avoid pop.
- [Phase machine bugs leave the page in a half state] -> Every phase transition sits in one function with `try/finally`, and `phase = 'tracker'` is the fallback.
