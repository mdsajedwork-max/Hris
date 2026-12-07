## 1. Silk component

- [x] 1.1 Create `SilkBackground.svelte`: canvas, raw WebGL quad, vertex + ported silk fragment shader, uniforms (time, colour, speed, scale, rotation, noise), attribution header
- [x] 1.2 Tune constants: banner green, compressed pattern range, slow speed, low grain (constants at top of file)
- [x] 1.3 Add resource limits: half-resolution, ~30fps cap, pause on hidden tab / off-screen, cleanup on destroy

## 2. Fallbacks

- [x] 2.1 Reduced motion: render a single static frame and stop
- [x] 2.2 No WebGL / compile failure: hide canvas, leave plain green, no console error

## 3. Integrate

- [x] 3.1 In `StageActionController.svelte`, mount `SilkBackground` (z-0, pointer-events-none, aria-hidden) inside the final-stage block
- [x] 3.2 Remove the SVG silk layers, their script helpers and styles

## 4. Verify

- [ ] 4.1 Run `npm run check` and ask the user to visually confirm the green silk (speed, contrast, text readability)
