## Why

The Exit Process hero is a compact card and feels plain. A taller hero with a subtle matrix-style character field in its bottom-right corner gives the page presence while keeping the calm, friendly tone.

## What Changes

- Hero card on `/offboarding-management/exit-process` becomes `min-h-[700px]` on desktop (reduced on small screens), content vertically centered, larger heading.
- Add a decorative matrix-style layer anchored bottom-right: faint falling glyph columns that are brightest at the corner and fade out by roughly the middle of the hero (never full-width).
- Implemented with a small in-repo canvas component, no new package.
- Animation is slow and low-frame-rate; it is static under `prefers-reduced-motion`, pauses when off screen, and is hidden from assistive tech.
- **Assumption:** the effect is animated (falling glyphs), tinted with the primary color at low opacity, and works in light and dark mode.

## Capabilities

### New Capabilities
- `exit-hero-matrix-corner`: Hero height and the corner matrix-glyph decoration for the Exit Process landing page.

### Modified Capabilities

## Impact

- `src/routes/offboarding-management/exit-process/+page.svelte` (hero markup)
- New: `src/lib/components/offboarding/MatrixCorner.svelte`
- Builds on the unarchived `exit-process-landing-page` change; no dependencies added.
