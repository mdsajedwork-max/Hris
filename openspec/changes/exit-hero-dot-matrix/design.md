## Context

The hero is an elevated `Card` in `exit-process/+page.svelte`. The Card component has no slot for backgrounds, and only passes `class`. See proposal.md for scope.

## Goals / Non-Goals

**Goals:** 700px hero, static corner dot-matrix, zero dependencies.
**Non-Goals:** animation, canvas/WebGL (cf. `SilkBackground.svelte`), changes to hero copy or CTA behaviour.

## Decisions

- **Pure CSS dot pattern:** a decorative absolutely-positioned `div` (`aria-hidden`, `pointer-events-none`) with `radial-gradient(circle, var(--primary) 1.5px, transparent 1.6px)` tiled at about 14px, over `relative overflow-hidden` on the Card. Alternatives (canvas, npm packages) add weight for no visual gain.
- **Corner fade via mask:** `mask-image: radial-gradient(circle at 100% 100%, black 0%, transparent 55%)` limits it to the corner and reaches nothing by roughly the middle. Also set `-webkit-mask-image`.
- **Dots growing toward the corner:** layer a second, finer pattern under a tighter mask (about 30%) so density and apparent size increase near the corner; a single uniform grid with fade would look flat.
- **Tokens only:** colour from `--primary` with low opacity (about 0.35 to 0.5), so dark mode works without extra rules.
- **Height:** `min-h-[520px] md:min-h-[700px]` with `flex flex-col justify-center`; content gets `relative z-10` above the decoration.
- **Card usage:** pass layout classes through `class`; the decoration `div` goes inside the Card children.

## Risks / Trade-offs

- [Mask unsupported in old browsers] → Decoration simply shows unmasked at low opacity; acceptable, and `-webkit-` prefix covers Safari/Chromium.
- [Dots reduce text contrast on small screens] → Text sits above (z-10) and mask keeps the left side clear.
