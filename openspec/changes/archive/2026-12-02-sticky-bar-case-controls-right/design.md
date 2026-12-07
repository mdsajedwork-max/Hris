## Context

The sticky dossier action bar contains a "Return to Directory" button on the left and a "Case X of Y / Prev / Next" control group. Currently both are positioned on the left side of the bar, leaving the right side empty. The bar uses `flex ... justify-between` but the controls are not being pushed to the right. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**
- Push the case position indicator and Prev/Next controls to the right side of the sticky bar
- Keep the "Return to Directory" button on the left side
- Maintain visual balance and clear separation between the two groups

**Non-Goals:**
- Changing the order or content of the controls
- Modifying the bottom Prev/Next case cycling controls
- Changing the bar's height or padding

## Decisions

### Decision 1: Use `ml-auto` to push controls to the right

**Choice:** Add `ml-auto` (margin-left: auto) to the case controls container div.

**Rationale:** In a flex container, `ml-auto` on a child element pushes it to the right by consuming all available space to its left. This is the simplest and most reliable way to separate the two groups without changing the flex layout structure. It works regardless of the container's width and is a standard Tailwind pattern.

**Alternatives considered:**
- Using `justify-between` on the parent — already present but not working as expected, possibly due to the content wrapper's max-width constraint
- Using `flex-1` on a spacer element — adds unnecessary markup
- Using `absolute` positioning — overkill for this simple layout change

## Risks / Trade-offs

- **[ml-auto has no effect on mobile]** → On mobile (`flex-col`), `ml-auto` has no effect since the container is stacked vertically. The controls will appear below the Return button, which is acceptable for mobile.
- **[Transition]** → The `transition-all duration-200` on the bar will animate the margin change smoothly when toggling between stuck and normal states.
