## Why

The stepper currently spreads all steps across the full width, so it carries little meaning and little motion. The user wants progress to feel tangible: finished steps gather on the left, steps to come wait on the right, and the active step sits over its heading, with circles sliding between those places as the process moves. Separately, the notice timeline on the Exit step overflows its card: the "Submitted" and "Expected payment" labels are cut off at the edges.

## What Changes

- Rework the shared `Stepper` into a three-zone layout: done circles stacked (overlapping) at the left border, upcoming circles stacked at the right border, and the current circle placed left-aligned over the step heading, no longer with a separate label beneath.
- Animate transitions: when a step completes its circle slides left into the done stack, and the next circle slides out of the right stack to the current position (about 450ms, eased).
- Stacks fan out on hover/focus so each circle can be identified and clicked (go back or view that step); a tooltip/label shows the step name.
- The Stepper renders the current step's title and optional subtitle; the form page and tracker pass them in instead of printing their own heading. The returned (fix) state stays amber with "!".
- Reduced motion: positions change without animation.
- Fix `NoticeTimeline` overflow: first label left-aligned, last label right-aligned, middle label centred but kept clear of both (moves above the line when too close), and end markers inset so nothing pokes outside the card.

## Capabilities

### New Capabilities
- `stepper-motion`: Stacked-circle stepper layout, current-step placement over the heading, slide animations, hover fan-out and accessibility.
- `notice-timeline`: Layout rules that keep timeline markers and labels inside their container.

### Modified Capabilities

## Impact

- Edit: `src/lib/components/ui/Stepper.svelte` (layout, animation, new `title`/`subtitle` props)
- Edit: `src/routes/offboarding-management/self-exit-process/apply/+page.svelte` and `src/lib/components/self-exit/Tracker.svelte` (pass titles; remove duplicate headings)
- Edit: `src/lib/components/self-exit/NoticeTimeline.svelte`
- Consumers: the apply form and the tracker are the only users of `Stepper`.
- No new dependencies.
