## Why

The "Good to know first" strip and the "Your journey" roadmap are separate full-width sections, so the heads-up reads as detached and the 7 step cards sit in a cramped single row. Merging them into one two-column block makes the page feel like a single guided unit that matches the hero's style.

## What Changes

- Merge "Good to know first" and "Your journey" into one two-column section: heads-up panel on the left (about 320px), journey on the right.
- Left panel: the three heads-up items stacked vertically, amber-tinted, with a small static dot-matrix corner echoing the hero.
- Right: the 7 step cards in a responsive grid (4 columns desktop, 2 tablet, 1 mobile); step 7 spans two columns on desktop and tablet so the grid has no empty cell.
- Cards restyled to match the hero: white elevated cards, large faint step numbers, bold titles, "Action from you" tag kept on action steps.
- The "Need help?" card stays as the separate footer and is not part of the grid.
- Below the `lg` breakpoint the heads-up panel stacks above the journey.

## Capabilities

### New Capabilities
- `exit-process-journey-layout`: Combined heads-up and journey section layout, grid behaviour and card styling on the Exit Process page.

### Modified Capabilities

## Impact

- `src/routes/offboarding-management/exit-process/+page.svelte` (sections 2 and 3 markup, small scoped style)
- `src/lib/data/exitProcessContent.ts` unchanged
- Refines the heads-up and roadmap requirements of the unarchived `exit-process-landing-page` change; no content or CTA behaviour changes.
