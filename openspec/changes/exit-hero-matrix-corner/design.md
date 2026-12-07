## Context

The hero is an elevated `Card` in `exit-process/+page.svelte`. The repo already has a hand-written WebGL decoration (`SilkBackground.svelte`) that is decorative-only, paused when unseen, and uses no animation package. `package.json` has no animation libraries.

## Goals / Non-Goals

**Goals:** a 700px hero and a subtle corner glyph field with no new dependency.

**Non-Goals:** interactivity, sound, or applying the effect to other pages.

## Decisions

- **2D canvas component (`MatrixCorner.svelte`) over a package or WebGL:** a falling-glyph field is a few dozen lines of canvas; a package or shader adds weight for a corner decoration.
- **Fade by CSS mask, not per-glyph math:** the canvas fills a bottom-right box (about 60% x 60%) and a `radial-gradient` mask anchored at the corner fades it to transparent by ~50%. This guarantees "corner to middle" regardless of canvas size.
- **Glyph set:** digits plus a few katakana, drawn at small size in the primary color, low alpha, with a brighter head per column and trailing fade.
- **Motion:** about 20 fps via `requestAnimationFrame` throttling, slow drop speed; `IntersectionObserver` pauses off screen; `prefers-reduced-motion` draws one static frame.
- **Color:** read the `--primary` CSS variable at mount and on theme change so dark mode follows tokens.
- **Layout:** the hero Card gets `relative overflow-hidden min-h-[520px] md:min-h-[700px]`, content in a `relative z-10` flex column centered vertically; canvas is `absolute bottom-0 right-0 pointer-events-none` with `aria-hidden`.

## Risks / Trade-offs

- [Glyphs reduce text contrast] -> Keep alpha low and the text column left of the effect; mask fades before the content area.
- [Canvas cost] -> Low fps, small render area, pauses when hidden.
- [Theme change not picked up] -> Re-read the color when the `dark` class toggles.
