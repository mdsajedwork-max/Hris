## Context

How things work today:
- `ui/Modal.svelte` renders `{#if open}` a backdrop plus a card, with header, body and footer slots. It closes by setting `open = false` and calling `onclose`.
- `LessonEditor` and `QuestionsModal` own a local `open` that starts `true`. Their parents (`ModuleList`, the course page) unmount them on `onsave` and `onclose`, so today nothing could animate out.
- `DotRipple.svelte` already draws a canvas dot grid with a flood (dots grow until they merge).

Requirements are in `specs/ld-modal-dot-build/spec.md`.

## Goals / Non-Goals

**Goals:**
- One opt-in prop on `Modal`; the canvas work isolated in one component.
- No change for the other 12 `Modal` usages.

**Non-Goals:**
- Turning the effect on app-wide, an animation library, or sound.

## Decisions

1. **API.** `Modal` gets `reveal?: 'dots'` and `onclosed?: () => void`.
   - With `reveal`, setting `open = false` (from inside or from the parent) does not unmount at once. A `leaving` state keeps it rendered while the dissolve plays, then `onclosed` fires.
   - Without `reveal`, `onclosed` fires immediately, so existing behaviour is unchanged.
   - `onclose` keeps its current meaning: the user asked to close.

2. **Direction (revised after review).** There is no origin point. The matrix sweeps across the card from its bottom-right corner to its top-left on open (k = distance from the bottom-right corner / diagonal), and from top-left to bottom-right on close. The dots are white, not the theme colour.

3. **`DotBuild.svelte`** is a fixed, full-viewport `<canvas>`, `pointer-events: none`, `aria-hidden`, placed above the backdrop and below the card. Props: `origin`, `target` (the card's `DOMRect`, measured after mount), `mode: 'in' | 'out'`, `onphase`. A single `requestAnimationFrame` timeline runs, with times in ms:

   | Window | `in` (build) | `out` (dissolve) |
   |---|---|---|
   | 0–300 | about 120 dots move origin → grid cell (gap ≈ target width / 12), staggered by distance, `cubicOut` | — |
   | 300–600 | the dot radius grows from 2px to `gap * 0.75`, so neighbours overlap into a solid fill (the DotRipple flood idea) | — |
   | 600–800 | the canvas fades out while the card fades in (`onphase('card')`) | — |
   | 0–150 | — | dots appear over the card |
   | 0–400 | — | dots shrink and drift back to the origin |
   | 400 | — | `onphase('done')` |

   The dot colour is read once from `getComputedStyle(document.documentElement).getPropertyValue('--primary')`, so it follows the theme. The canvas uses the device pixel ratio, like `DotRipple`.

4. **Content stagger.** The card body and footer get `data-reveal`. When the card phase starts, the modal adds a `revealing` class. A CSS rule then gives each direct child of the body (and the footer) `animation: rise 300ms ease-out both` with `animation-delay: calc(var(--i) * 60ms)`, where `--i` is set by a small action on mount. Every content row lands by about 1.1 s.

5. **Close during the build.** The modal switches `DotBuild` to `out` from its current dot state. If the build had not reached the card yet, the dots simply return. Escape and buttons are live from frame 0, because the card is mounted (only at opacity 0) from the start.

6. **Reduced motion.** `matchMedia('(prefers-reduced-motion: reduce)')`. When it matches, skip `DotBuild` entirely and use a 150 ms opacity transition, in and out.

7. **Callers.**
   - `LessonEditor` and `QuestionsModal` pass `reveal="dots"`. On save they call `onsave` (the store updates immediately) and set `open = false`.
   - Their `Modal` gets `onclosed={onclose}`, so the parent unmounts them only after the dissolve.
   - Parents (`ModuleList.saveLesson`, `saveQuiz`, and the course page's final bank) stop clearing their edit state in `onsave`. They clear it only in `onclose`, which now arrives after the dissolve.

## Risks / Trade-offs

- [A 1.1 s build on every open can feel slow when editing many lessons] → The user explicitly chose the full build every time. Inputs are usable as soon as they appear.
- [Canvas cost] → About 120 dots for roughly 1 s, drawn only while animating; the loop stops after the build.
- [Changing `Modal` affects 12 usages] → All new behaviour sits behind `reveal`; without it the code path is the same as today, and `onclosed` fires synchronously.
