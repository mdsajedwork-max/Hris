## Context

Seventeen files contain the class `grid-cols-[320px_1fr]` for the amber-panel layout: `DeskShell` (already stepped to 240/288/320 by `slim-desk-side-panel`), `AppraisalShell` (`lg:` normally, `2xl:` when `wide`), `TrackerBody`, and 14 route pages under L&D and offboarding. They all use the shared `AmberPanel`, whose padding already shrinks below `xl`. The duplication of the width is the root cause of the miss. Layout constants already live in `tokens.css` (`--sidebar-w`, `--topbar-h`).

## Goals / Non-Goals

**Goals:**
- One definition of the panel width, applied to every page with the panel.
- Same visible sizes as agreed: 240 / 288 / 320 by breakpoint.

**Non-Goals:**
- Wrapping the 17 layouts in a new shared component (they differ: transitions, the `viz` class, the wide Appraisal variant, conditional summaries).
- Changing the panel's content, `AmberPanel` styling or the page content areas.
- Any change at 1536px+ or below 1024px.

## Decisions

### Decision 1: A CSS custom property with breakpoint steps
In `tokens.css` add `--desk-panel-w: 240px;` and, in the same file, `@media (min-width: 1280px) { :root { --desk-panel-w: 288px } }` and `@media (min-width: 1536px) { :root { --desk-panel-w: 320px } }`. This mirrors the existing token approach and keeps the numbers in one place. Alternatives considered: a Tailwind `@utility` class (also single-source, but a token is simpler and readable in devtools); a shared wrapper component (rejected, see Non-Goals).

### Decision 2: Mechanical class swap
Replace `grid-cols-[320px_1fr]` with `grid-cols-[var(--desk-panel-w)_1fr]` in all 17 files, keeping each file's breakpoint prefix (`lg:` everywhere, `2xl:` for the wide Appraisal branch). `DeskShell` drops its three stepped classes in favour of `lg:grid-cols-[var(--desk-panel-w)_1fr]`. A final search for `grid-cols-[320px` must return nothing.

### Decision 3: Appraisal wide variant stays 2xl-only
At 2xl the token resolves to 320px, so the wide variant keeps its current look.

## Risks / Trade-offs

- Tailwind must see the arbitrary value `grid-cols-[var(--desk-panel-w)_1fr]` as a complete class string; it appears literally in each file, so it is generated normally.
- The token is global: any future layout that wants a different panel width needs its own value rather than reusing this one.
- Many files change by one line each; a visual check of one page per area (L&D Overview, an offboarding page, Appraisal, DeskShell page) at 1024, 1280 and 1536px is enough to confirm.
