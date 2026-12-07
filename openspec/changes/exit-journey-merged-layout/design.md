## Context

Sections 2 (heads-up strip) and 3 (journey, `lg:grid-cols-7`) live in `exit-process/+page.svelte`. The hero uses an elevated Card, bold type, primary-coloured dots and a static dot-matrix corner. See proposal.md for scope.

## Goals / Non-Goals

**Goals:** one cohesive two-column section; gap-free card grid; visual consistency with the hero.
**Non-Goals:** content changes, animation, or moving the help card.

## Decisions

- **CSS grid wrapper:** `grid gap-6 lg:grid-cols-[320px_1fr]`; the left panel is a plain amber-tinted rounded block, the right is the journey. Alternative (flex) gives no benefit.
- **Card grid:** `grid gap-4 sm:grid-cols-2 xl:grid-cols-4` with step 7 as `sm:col-span-2`. At 2 columns, 7 cards plus the span fill exactly; at 4 columns the second row is 1+1+2. On mobile it is a single column and no span applies.
- **Breakpoint for 4 columns:** `xl`, not `lg`, because the left panel takes 320px and cards would get too narrow at `lg`.
- **Card styling:** reuse `Card` (elevated look via standard variant plus hover shadow), large number in `text-text-muted/40`, title `font-bold`. Action tag stays the existing amber `Badge`.
- **Corner dots on the amber panel:** reuse the scoped dot style with a smaller radial mask and no wave animation, to keep the panel calm.
- **Data:** `exitProcessContent.ts` is unchanged; the span is decided by index in the markup.

## Risks / Trade-offs

- [Left panel plus 4 columns is tight around 1024-1279px] → use 2 columns until `xl`.
- [Index-based span breaks if steps change] → comment it in the markup; revisit if the step count changes.
