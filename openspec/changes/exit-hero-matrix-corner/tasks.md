## 1. Component

- [x] 1.1 Create `src/lib/components/offboarding/MatrixCorner.svelte` (canvas glyph columns, primary color from CSS variable, ~20 fps, reduced-motion static frame, IntersectionObserver pause, `aria-hidden`, `pointer-events-none`); verify `npm run check` passes

## 2. Hero

- [x] 2.1 Update the hero in `exit-process/+page.svelte`: `relative overflow-hidden min-h-[520px] md:min-h-[700px]`, vertically centered content, larger heading; verify the CTA and notice still work
- [x] 2.2 Place `MatrixCorner` bottom-right with a corner-anchored radial mask fading to transparent by ~50%; verify the effect never spans the full hero in markup/CSS

## 3. Verification

- [x] 3.1 Run `npm run check` and confirm 0 errors and 0 warnings
- [ ] 3.2 Ask the user to review visually (light/dark, mobile, reduced motion); no browser testing by the assistant
