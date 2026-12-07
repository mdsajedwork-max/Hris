## Why

Pressing "Submit resignation" currently navigates away with no moment of confirmation. The hero of the form already has a dot-matrix corner, so it can carry a calm, smooth animation that tells the user their request really went through, in the same visual language as the rest of the self-exit pages.

## What Changes

- On pressing Submit (and on resubmitting after a fix), the hero of the apply page plays a one-time sequence:
  1. A ripple front starts at the bottom-right corner and sweeps to the top-left.
  2. Dots behind the front grow until they overlap and the hero is filled with the primary blue.
  3. The hero text turns white as the front passes.
  4. After a short hold, the background cross-fades from blue to green to signal success.
- The hero then shows the final state: "Request submitted" (or "Request updated" on resubmit), the reference number, and a **Track my request** button. No automatic redirect.
- `DotRipple` gains a driven "flood" mode (progress 0 to 1) in addition to its pointer-driven ripple.
- Reduced motion: the wave is skipped and the hero switches directly to the green final state.
- Assumptions recorded: green is the darker success green for white-text contrast (default `#059669`, with the small reference line set in bold); the user stays on the page after the animation.

## Capabilities

### New Capabilities
- `submit-flood-animation`: The submit-time hero animation, its final success state, and its accessibility and reduced-motion behaviour.

### Modified Capabilities

## Impact

- Edit: `src/lib/components/offboarding/DotRipple.svelte` (flood progress prop and rendering)
- Edit: `src/routes/offboarding-management/self-exit-process/apply/+page.svelte` (submit flow, hero states, inverted text, final state)
- Edit: `src/lib/data/resignationForm.svelte.ts` (submit returns the outcome and reference without immediate navigation)
- No new dependencies.
