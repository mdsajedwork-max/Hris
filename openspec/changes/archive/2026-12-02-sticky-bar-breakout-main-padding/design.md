## Context

The sticky dossier action bar was given full-width collapse behavior in the `sticky-bar-full-width-collapse` change. However, the bar remains constrained by the `<main>` element's `p-[18px]` padding (defined in `AppShell.svelte`). When stuck, the bar has 18px of empty space on both sides — between the sidebar and the bar on the left, and between the bar and the window edge on the right. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**
- Make the sticky bar's background and border extend to the edges of the main canvas when stuck
- Keep the inner content constrained and centered
- No visual gaps on either side when stuck

**Non-Goals:**
- Changing the `<main>` element's padding (would affect all pages)
- Changing the sidebar width or position
- Modifying the global layout structure

## Decisions

### Decision 1: Negative margin to break out of main padding

**Choice:** Add `-mx-[18px]` to the sticky bar's conditional classes when stuck.

**Rationale:** The `<main>` element has `p-[18px]` which creates 18px of padding on all sides. A negative horizontal margin of `-mx-[18px]` on the stuck bar exactly counteracts this padding, allowing the bar to extend to the edges of the main canvas. This is the simplest, most targeted fix — a single Tailwind class addition.

**Alternatives considered:**
- Removing `<main>` padding and applying padding to individual pages — too broad, affects all pages
- Using `fixed` positioning — would require managing z-index, scroll behavior, and sidebar overlap
- Moving the bar outside `<main>` — requires layout restructuring
- Using `w-screen` with `relative` positioning — doesn't work with sticky positioning

### Decision 2: Content constraint remains unchanged

**Choice:** The inner content wrapper (`max-w-[1400px] mx-auto px-4`) stays as-is.

**Rationale:** The negative margin only affects the bar's outer element (background, border). The inner content wrapper continues to constrain the actual content (buttons, case counter) to a centered max-width container. This means the bar's background goes full-width while the content stays properly centered and spaced.

**Alternatives considered:**
- Removing content constraint — would cause buttons to stretch too far apart on wide screens
- Adjusting max-width — unnecessary, the current value works well

## Risks / Trade-offs

- **[Negative margin causes horizontal overflow]** → The `-mx-[18px]` exactly matches the `<main>` padding, so the bar extends to the main canvas edges without overflowing the viewport. No horizontal scrollbar should appear.
- **[Transition timing]** → The `transition-all duration-200` on the bar will animate the margin change smoothly, which is desirable.
- **[Dark mode]** → The bar's background color (`bg-surface`) adapts to dark mode via the existing `dark:` variants. The negative margin works the same in both modes.
