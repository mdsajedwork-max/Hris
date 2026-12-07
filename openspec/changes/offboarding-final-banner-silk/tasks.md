## 1. Final-stage banner styling

- [x] 1.1 In `StageActionController.svelte`, make the stage 8 wrapper solid green, full-bleed (`-mx-[18px]`), `rounded-none`, no side borders; leave other stages unchanged
- [x] 1.2 Restyle stage 8 icon chip, stage pill, owner/message text, status pill and both buttons for light-on-green contrast (light and dark themes)

## 2. Silk-wave animation

- [x] 2.1 Add two `aria-hidden`, `pointer-events-none` gradient layers behind content, shown only for stage 8, with content raised above them
- [x] 2.2 Add scoped slow keyframes (~40s / ~55s, ease-in-out, alternate) and a `prefers-reduced-motion` override

## 3. Silk-cloth refinement

- [x] 3.1 Replace the blurred blob layers with three seamless SVG wave-band layers (crest/trough gradient, ~10% peak, ~1px blur) behind the content
- [x] 3.2 Animate with slow translateX loops (~60s / ~80s / ~100s, differing directions and amplitudes) plus gentle vertical bob; keep reduced-motion override
- [x] 3.3 Mask the bands toward the text area so headline and buttons stay readable

## 4. Verify

- [ ] 4.1 Run `npm run check` and ask the user to visually confirm the Disbursed banner
