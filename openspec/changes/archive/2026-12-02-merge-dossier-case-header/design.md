## Context

`+page.svelte` renders, inside a `space-y-6` column: a 0px sentinel, the sticky bar (`sticky top-[60px] z-30`, toggling card vs full-bleed classes on `stuck`, with a `px-[34px]` inner wrapper when stuck), then `ClearancePipeline` as a separate card. `stuck` comes from an IntersectionObserver on the sentinel with `rootMargin: -60px`. `ClearancePipeline` currently owns identity, segmented bar and actions.

## Goals / Non-Goals

**Goals:** one visual header; zero layout shift on stick; case identity visible while stuck; reuse existing `stuck` logic.

**Non-Goals:** changing the observer, sticky offset, Prev/Next/Esc behaviour, `StageActionController`, or data shapes.

## Decisions

- **Split card, not a collapsing card.** The sticky bar keeps its current role and height; `ClearancePipeline` becomes the card's bottom half in normal flow. At rest the sticky bar uses `rounded-t-xl border border-b-0` and the pipeline uses `rounded-b-xl border border-t` (the hairline divider). They stay siblings in the existing `space-y-6` column (a new wrapper would become the sticky element's containing block and stop it sticking once the header scrolled away); the gap is removed with `mb-0` on the sticky bar, which overrides the zero-specificity `space-y` margin. Rest and stuck padding are both `py-2.5` so the row height is constant. *Alt:* a single tall sticky card collapsing on stick was rejected because hiding content changes height and shifts the page.
- **Stuck state unchanged at the container level.** When `stuck`, the sticky bar keeps today's full-bleed classes (`rounded-none border-0 border-b -mx-[18px]`). Since the pipeline scrolls away beneath it, no join handling is needed while stuck.
- **Stuck-only identity.** A middle slot in the sticky bar renders the employee name (`text-sm font-black truncate`) and a 20px mini ring, with `opacity-0 pointer-events-none` → `opacity-100` on `stuck` and `transition-opacity`. It is always in the DOM with fixed height so the row does not resize. Hidden below `sm` except the name.
- **Progress ring as a small inline SVG snippet.** Two `<circle>`s (track `stroke-border-default`, progress `stroke-primary` or `stroke-status-present` when complete) using `stroke-dasharray` for `done/total`, `stroke-linecap="butt"` to avoid a capsule look. Size 40px at rest with `done/total` centred in `text-[10px] tabular-nums`; 20px when stuck without text. Implemented as a tiny `ProgressRing.svelte` (props: `done`, `total`, `size`, `complete`) because both files need it. *Alt:* duplicating SVG in two files was rejected.
- **Hierarchy tuning.** In the sticky bar, Return button becomes a quieter text link (`text-text-secondary`, no filled background) and the case position stays a small muted label, so the name below (`text-lg font-black`) dominates.
- **Derivations.** `done = stages.filter(completed).length`, `current`, `next`, and `cleared` stay in `ClearancePipeline`; the page computes `done` for the stuck ring from `activeRecord` directly.

## Risks / Trade-offs

- [Join seam between two elements may misalign by 1px] → both use the same `border-border-default/90` token and identical horizontal extents inside the same wrapper.
- [Sticky bar z-index over the pipeline top border during transition] → pipeline border-t acts as the divider, so overlap is visually identical.
- [Mini ring and name crowd the stuck bar at mid widths] → hide case-position text below `md` and mini ring below `sm`.
