## Why

The "Case X of Y / Prev / Next" controls still render next to "Return to Directory" on the left of the sticky dossier bar, even though `ml-auto` was added in `sticky-bar-case-controls-right`. The content wrapper only gets `w-full` when the bar is stuck, so in the normal state it shrinks to its content and `ml-auto` has no free space to consume.

## What Changes

- **Always make the content wrapper full width** — apply `w-full` to the wrapper div in both the stuck and unstuck states so `ml-auto` (and `justify-between`) can push the case controls to the right edge.

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `offboarding-dossier-navigation`: The case controls must sit on the right of the sticky bar in both the normal and stuck states.

## Impact

- **Affected files:** `src/routes/offboarding/+page.svelte` (wrapper class around line 404)
- **Dependencies:** none
