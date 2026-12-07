## 1. Hero size

- [x] 1.1 In `exit-process/+page.svelte`, make the hero Card `relative overflow-hidden flex flex-col justify-center min-h-[520px] md:min-h-[700px]` with larger heading text; verify `npm run check` passes
- [x] 1.2 Give hero text content `relative z-10` and a `max-w-xl` column so it stays above the decoration

## 2. Dot-matrix corner

- [x] 2.1 Add an `aria-hidden`, `pointer-events-none` decorative div with a tiled radial-gradient dot pattern in `--primary` at low opacity, anchored bottom-right
- [x] 2.2 Add the corner `mask-image` (and `-webkit-` prefix) so dots fade out by about mid-hero; add a second finer layer for denser dots near the corner
- [x] 2.3 Confirm no animation, no new dependency, and no hard-coded colours; verify `npm run check` shows 0 errors

## 3. Verification

- [ ] 3.1 Ask the user to review visually (light/dark, mobile) since the assistant does not browser-test
