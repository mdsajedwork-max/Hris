## Context

`Stepper.svelte` is an evenly spaced `flex` list of numbered circles with labels and a filling connector, used by the resignation form and the tracker (both print their own headings under it). `NoticeTimeline.svelte` positions three markers by percentage and centres every label with `-translate-x-1/2`, which clips the first and last labels. See proposal.md for scope.

## Goals / Non-Goals

**Goals:** a stacked-circle stepper with sliding circles; title ownership in the stepper; a timeline that never overflows.

**Non-Goals:** changing step logic or validation, new dependencies, or animating the timeline.

## Decisions

- **Positioned circles with CSS transitions:** each circle is absolutely positioned inside a fixed-height track, with `left`/`transform` computed from its state: done at `i * OVERLAP` from the left, upcoming at `calc(100% - SIZE - (n - 1 - i) * OVERLAP)` from the right, current at `doneCount * OVERLAP + GAP`. The transition on `left` (`450ms cubic-bezier(0.22, 1, 0.36, 1)`) produces the slide with no JS animation loop. Alternatives (FLIP with JS, a library) add weight for the same result.
- **Stable DOM order:** the `<ol>` keeps one `<li>` per step in order, so keyboard and screen-reader order never change while positions do.
- **Fan-out:** on `:hover`/`:focus-within` of a stack, circles in that stack get an extra offset via a CSS variable (`--spread`), so they separate without changing DOM. Names appear as a small text label under each circle only while fanned out.
- **Z-order:** within the done stack later circles sit above earlier ones; in the upcoming stack earlier circles sit above, so the nearest-to-current circle is always on top.
- **Title block:** `Stepper` takes `title` and `subtitle` props and renders them under the current circle, aligned with the circle's left edge. The apply page and tracker remove their separate `h2` and pass the text in.
- **Connector:** a thin line runs between the done stack and the upcoming stack behind the current circle, fading at both ends, replacing the per-step fill.
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` sets transition duration to 0.
- **Timeline:** wrap markers in a container with horizontal padding equal to the marker radius; first label `left: 0; text-align: left`, last `right: 0; text-align: right`, middle label centred with its `left` clamped; when its centre is within half a label width of either end label, flip it above the line (`bottom: 1rem`) instead of below. All label widths use `max-width` with wrapping to survive narrow widths.

## Risks / Trade-offs

- [Overlapping circles shrink click targets] -> Hover/focus fan-out spreads them before they can be clicked; keyboard focus triggers the same spread.
- [Many steps overflow the fixed zones] -> Overlap is a CSS variable; five and six steps fit easily, and the overlap can tighten for more.
- [Heading ownership change touches two pages] -> The change is mechanical; both pages already pass the same strings.
- [Absolute positioning needs a fixed track height] -> Height is set from the circle size plus the title block, with the title block in normal flow below.
