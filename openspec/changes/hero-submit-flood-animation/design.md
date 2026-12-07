## Context

`DotRipple.svelte` is a canvas that draws a dot grid in the bottom-right corner (eased fade) and reacts to the pointer with a wake. The apply page header is an elevated `Card` using it. The form store `resignation.submit()` currently creates the request and the page immediately navigates to the tracker. See proposal.md for scope.

## Goals / Non-Goals

**Goals:** a smooth, one-time flood animation on submit that settles into a green success state with a Track button; keep the hero legible throughout; respect reduced motion.

**Non-Goals:** animating the tracker, an automatic redirect, new dependencies, or a reusable celebration framework.

## Decisions

- **Driven flood in `DotRipple`:** new optional prop `flood?: number` (0 to 1). When defined, dots render with size from their distance to the bottom-right corner relative to a front position `front = flood * (diagonal + band)`: scale = smoothstep over the band behind the front, reaching a radius of about 0.75 of the grid gap so neighbours overlap and cover the surface. The existing pointer wake is paused while flooding. Alternative of a CSS mask or clip-path circle was rejected because the requirement is dots that grow, not a plain reveal.
- **Page owns the timeline:** the apply page runs a tween (`Tween` from `svelte/motion`, about 1500ms, `cubicInOut`) for `flood`, then a short hold, then toggles a `done` state that cross-fades the card background from blue to green (CSS transition ~600ms). One state machine: `idle -> flooding -> done`.
- **Layered colours:** the card's own background is `bg-surface` in `idle`, `bg-primary` once `flood` crosses ~0.9 (transition 300ms to hide any gaps between dots), and `bg-[#059669]` in `done`. The canvas dots are drawn in the primary colour throughout, then fade out when `done` begins so the green is clean.
- **Text inversion:** hero text colour switches to white with `transition-colors 400ms`, triggered when `flood` reaches ~0.55 (front near the text), so it flips as the front passes. Controls inside the hero inherit light variants.
- **Green choice:** `#059669` for contrast with white large text (about 3.8:1); the reference line uses `font-semibold` to compensate. A darker `#047857` can be swapped by changing one value.
- **Submit flow:** `resignation.submit()` returns `{ reference, resubmitted }` and does not navigate. The page then starts the sequence; the Submit button is disabled once pressed. After `done`, the hero shows heading ("Request submitted" or "Request updated"), reference and **Track my request** (`goto` the tracker).
- **Reduced motion:** detect via `matchMedia`; skip the tween and go straight to `done`.
- **Accessibility:** an `aria-live="polite"` region announces "Your request has been submitted" at `done`; the animation canvas stays `aria-hidden`.

## Risks / Trade-offs

- [Per-frame canvas cost during flood] -> Only a few hundred ms of heavy drawing; dots count is a few thousand; the loop stops after completion.
- [Gaps between dots at the end] -> The background switches to blue before the front finishes, so gaps never read as holes.
- [Contrast of white on green] -> Darker green, bold small text, and a one-line change to go darker.
- [User expects redirect] -> The Track my request button is the single obvious next action; auto-redirect can be added later.
