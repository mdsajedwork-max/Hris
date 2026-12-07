## Context

Unstuck, the bar sits inside `<main class="p-[18px]">` with `p-4` (16px), so controls are 34px from the viewport edge, aligned with the content below. Stuck, the bar gets `-mx-[18px] px-0` to bleed to the viewport edges, and the wrapper adds `max-w-[1400px] mx-auto px-4`, which centers the content on wide screens. See proposal.md - Why.

## Goals / Non-Goals

**Goals:** identical horizontal control positions in both states.

**Non-Goals:** changing vertical padding, the bleed effect, or the mobile stacked layout.

## Decisions

### Decision 1: Replace max-width centering with fixed padding
Stuck wrapper class becomes `px-[34px] w-full` (18px page padding + 16px bar padding), no `max-w`/`mx-auto`.

**Rationale:** the page shell has no max width, so content below spans the full width minus 18px; matching that offset keeps alignment at every viewport size. Alternatives: keep `max-w` and also constrain the page content (larger change), or use `px-4` on the bar itself (does not compensate for the 18px bleed).

## Risks / Trade-offs

- [Shell padding changes later] → the 34px is derived from `AppShell` `p-[18px]`; note it next to the class.
- [Mobile] → same padding as the unstuck state, so no regression.
