## Context

The final-stage banner (stage 8) in `StageActionController.svelte` currently layers three SVG wave bands (CSS-animated) over solid green. They do not resemble cloth. The reference is the React Bits Silk effect: a single full-screen quad whose fragment shader computes `pattern` (sines + cosine warp + slow time offset, range 0.2-1.0), output as `colour * pattern - grain`. Its only colour input is a uniform, so green is a single value.

## Goals / Non-Goals

**Goals:**
- Convincing, gentle green silk behind stage 8 content.
- No new npm dependencies; small, self-contained component.
- Safe: pauses when unseen, reduced-motion and no-WebGL fallbacks.

**Non-Goals:**
- Using silk on other stages or pages.
- A general-purpose shader/background library.
- Changing banner content, layout or colours of text.

## Decisions

### Decision 1: Raw WebGL, not three.js
A `SilkBackground.svelte` creates a canvas, compiles a trivial vertex shader (clip-space quad) and the ported fragment shader, and draws one triangle-strip quad. Avoids `three` and `@react-three/fiber` (React-only) in the bundle. Uniforms: `uTime`, `uColor`, `uSpeed`, `uScale`, `uRotation`, `uNoiseIntensity`, resolution. Attribution header: React Bits (MIT + Commons Clause).

### Decision 2: Tuning for gentle and readable
Green `uColor` from the banner green. Remap `pattern` to a compressed range (about 0.75-1.0 of base) so the darkest fold is not dark, reducing contrast vs the demo's 0.2-1.0. Speed about one fifth of the demo default, low grain. All are constants at the top of the component for easy tweaking.

### Decision 3: Resource limits
Canvas rendered at ~50% device resolution and CSS-scaled; rAF loop capped ~30fps; `IntersectionObserver` and `visibilitychange` pause the loop; `prefers-reduced-motion` renders one frame then stops; context/compile failure leaves the canvas hidden so the green base shows.

### Decision 4: Integration
Mount inside the existing `{#if isFinal}` in `StageActionController.svelte` at `z-0` (absolute, `inset-0`, `pointer-events-none`, `aria-hidden`); content stays `z-10`. Remove the SVG layer markup, `silkPath`/`silkLayers` script and `.silk-*` styles. Keep the existing readability mask idea only if contrast testing shows it is needed.

## Risks / Trade-offs

- WebGL context per banner instance: only one banner is on screen, but the context is released on destroy.
- Shader tuning is visual; constants are exposed, and the user confirms the look.
- Commons Clause limits reselling the component itself, not use in this app; attribution added.
