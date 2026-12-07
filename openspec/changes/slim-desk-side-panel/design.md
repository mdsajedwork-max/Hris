## Context

`DeskShell.svelte` lays out the page frame as `lg:grid-cols-[320px_1fr]` with the amber panel (`AmberPanel.svelte`, `px-6 pb-6 pt-12`) in the first column. It is used by 18 pages. Items inside the panel (`AttentionItem`, `ActionList`) already wrap text.

## Goals / Non-Goals

**Goals:**
- A thinner panel on small laptops, fixed once in the shared components.
- No change at 1536px+ or below 1024px.

**Non-Goals:**
- Restyling the panel or its items.
- Per-page overrides or a user-resizable panel.
- Changing the panel's content or the hero.

## Decisions

### Decision 1: Breakpoint-stepped column widths
Change the grid to `lg:grid-cols-[240px_1fr] xl:grid-cols-[288px_1fr] 2xl:grid-cols-[320px_1fr]`. Stepped widths avoid a jump from 240 to 320 and keep the large-screen layout identical to today. A CSS `clamp()` was considered but fixed steps match how the rest of the app uses Tailwind breakpoints.

### Decision 2: Padding steps with the width
`AmberPanel` horizontal padding changes from `px-6` to `px-4 xl:px-6`. The top padding stays as is, because it aligns with the hero overlap (`-mt-12`, `pt-12`).

### Decision 3: No item changes
`AttentionItem` text already wraps, so it is left alone. If a specific page shows overflow at 240px, fix it in that component rather than widening the panel.

## Risks / Trade-offs

- A narrower panel wraps text more, so long item titles take more lines on small laptops. Acceptable for the extra content width.
- The change affects all 18 desk pages; a quick visual check of two or three representative ones (learner dashboard, My Courses, an exit desk) is needed.
- Pages that put wide content in the panel (if any) could overflow at 240px; check while verifying.
