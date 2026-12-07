## Why

The Exit Process hero is a compact card. As the first thing an employee sees when resigning, it should feel spacious and considered, with a touch of visual depth that stays calm.

## What Changes

- Enlarge the hero on `/offboarding-management/exit-process` to a minimum height of 700px (smaller minimum on narrow screens), vertically centering the text, with a larger heading.
- Add a static dot-matrix gradient in the bottom-right corner: a grid of dots in the primary colour that grows and brightens toward the corner and fades out by roughly the middle of the hero. No animation.
- Decoration is purely visual: hidden from assistive tech, non-interactive, no new dependency.

## Capabilities

### New Capabilities
- `exit-process-hero`: Size, layout and corner dot-matrix decoration of the Exit Process hero. Refines the hero requirement of the unarchived `exit-process-landing-page` change without altering its content or CTA behaviour.

### Modified Capabilities

## Impact

- `src/routes/offboarding-management/exit-process/+page.svelte` (hero markup and a small scoped style)
- No new packages, tokens, or data files.
