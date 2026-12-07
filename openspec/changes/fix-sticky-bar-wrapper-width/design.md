## Context

The bar is an outer flex container whose only child is a content wrapper (`src/routes/offboarding/+page.svelte`). The wrapper has its own `flex justify-between` and holds the Return button and the case controls (`ml-auto`). Its width class is conditional: `max-w-[1400px] mx-auto px-4 w-full` when stuck, empty otherwise. See proposal.md - Why.

## Goals / Non-Goals

**Goals:**
- Wrapper spans the bar's full width in both states.

**Non-Goals:**
- Changing the stuck-state max-width/padding, control order, or the mobile stacked layout.

## Decisions

### Decision 1: Add `w-full` to the unstuck branch

**Choice:** change the unstuck branch of the wrapper class from `''` to `'w-full'`.

**Rationale:** Minimal, and gives `justify-between`/`ml-auto` free space. Root cause is the shrink-to-fit wrapper, not the missing `ml-auto`.

**Alternatives considered:**
- `flex-1` on the wrapper: equivalent, but `w-full` matches the stuck branch.
- Removing the wrapper: larger diff, and the stuck state needs it for max-width.

## Risks / Trade-offs

- [Wrapper padding differs between states] → unchanged; only width is affected.
- [Mobile] → `flex-col` stacks anyway; `w-full` is harmless.
