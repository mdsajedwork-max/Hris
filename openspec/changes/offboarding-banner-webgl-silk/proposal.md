## Why

The SVG wave layers in the final-stage offboarding banner do not look like silk cloth; they read as flat drifting bands. Real silk needs per-pixel shading of a flowing surface. The React Bits "Silk" background (shader-based) is the desired look, in green instead of the demo's blue/grey.

## What Changes

- Add a small `SilkBackground` Svelte component that renders a silk shader (ported from the React Bits Silk fragment shader) on a canvas using raw WebGL, with no new dependencies (no three.js / React Three Fiber).
- Use it behind the final-stage (stage 8) banner content in place of the SVG wave layers, which are removed.
- Tint it with the banner green and tune it gentle: reduced pattern contrast, slow speed, low grain, so text stays readable.
- Performance/safety: half-resolution render, capped frame rate, pause when hidden or off-screen, static frame for reduced motion, plain-green fallback if WebGL is unavailable.
- Add license attribution (React Bits, MIT + Commons Clause) in the component header.

## Capabilities

### New Capabilities
- `offboarding-final-stage-banner`: Visual and motion requirements for the final-stage banner background. (Extends the delta introduced in `offboarding-final-banner-silk`; the silk-motion requirement is restated here to require a cloth-like shaded surface.)

### Modified Capabilities

## Impact

- New: `src/lib/components/offboarding/SilkBackground.svelte`.
- `src/lib/components/offboarding/StageActionController.svelte`: swap SVG silk layers for the component; remove related script/styles.
- No new npm dependencies.
- Supersedes tasks 2.x and 3.x of `offboarding-final-banner-silk` (SVG layers); archive that change after this one is verified.
