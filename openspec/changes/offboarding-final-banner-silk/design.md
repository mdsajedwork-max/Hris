## Context

`StageActionController.svelte` renders one banner whose wrapper classes switch on `activeStage.id`; stage 8 currently uses `bg-status-present-bg/25` with a rounded border. The page's `<main>` has 18px padding, and earlier changes (`sticky-bar-breakout-main-padding`) break out of it with `-mx-[18px]`.

## Goals / Non-Goals

**Goals:**
- Solid green, full-bleed, square banner for stage 8 only.
- Calm silk-wave light animation that never hurts readability.
- Readable light-on-green content.

**Non-Goals:**
- Changing stages 3-7 styling.
- Changing global layout or `<main>` padding.
- New dependencies or JS-driven animation.

## Decisions

### Decision 1: Conditional wrapper classes
For stage 8 use a solid green background (`bg-status-present`, adjusted darker if contrast needs it), `-mx-[18px]`, `rounded-none`, `border-x-0`. Other stages unchanged. Alternative of moving the banner out of the padded container was rejected as a layout restructure.

### Decision 2: Seamless silk-fold layers (supersedes blurred blobs)
Blurred radial blobs read as a flat glow, not cloth. Instead, three absolutely positioned, `pointer-events-none`, `aria-hidden` layers (`z-0`; content `relative z-10`), each an inline SVG tile 200% wide (`preserveAspectRatio="none"`) containing a periodic sine-like wave band. Each band is filled with a vertical gradient: soft white crest (~10% peak), transparent middle, faint dark-green trough (~8%), plus ~1px blur for a soft fabric edge. A CSS `translateX` from 0 to -50% loops the tile seamlessly (linear/ease-in-out, no jump), with a slight slow vertical bob. Layers differ in wave amplitude/wavelength, direction and period (~60s, ~80s, ~100s) so folds drift past each other like slow-motion silk. A horizontal/radial mask fades the bands where the text sits. Wrapper keeps `overflow-hidden`. Intensity is "gentle": folds noticeable only on a close look.

### Decision 3: Reduced motion
`@media (prefers-reduced-motion: reduce)` sets `animation: none` on the layers.

### Decision 4: Light-on-green content
For stage 8 only: icon chip `bg-white/20 text-white`, stage pill `bg-white/15 text-white border-white/25`, title/owner/message in white / white-80, status pill and buttons translucent white with white text, primary button solid white with green text.

## Risks / Trade-offs

- Negative margin hard-codes the 18px main padding; if padding changes the banner gap reappears (same trade-off accepted in the sticky-bar change).
- Blur layers cost some GPU on low-end devices; mitigated by three layers and transform-only animation.
