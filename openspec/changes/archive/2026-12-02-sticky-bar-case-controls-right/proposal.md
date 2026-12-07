## Why

The "Case 1 of 6", "Prev", and "Next" controls are currently positioned on the left side of the sticky bar, bunched together with the "Return to Directory" button. This leaves the right side of the bar empty and makes the controls hard to find. The controls should be pushed to the right side of the bar for better visual balance and usability.

## What Changes

- **Push case controls to the right** — Add `ml-auto` to the "Case 1 of 6 / Prev / Next" container div so it is pushed to the right side of the sticky bar, separating it from the "Return to Directory" button on the left.

## Capabilities

### New Capabilities
<!-- None — this is a refinement of an existing capability -->

### Modified Capabilities
- `offboarding-dossier-navigation`: The sticky bar layout is modified to position the case position and Prev/Next controls on the right side of the bar.

## Impact

- **Affected files:**
  - `src/routes/offboarding/+page.svelte` — add `ml-auto` to the case controls container div
- **Dependencies:** No new packages needed.
- **Design system:** Follows existing design tokens and layout patterns.
