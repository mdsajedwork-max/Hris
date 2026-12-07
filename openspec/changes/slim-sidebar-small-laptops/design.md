## Context

`Sidebar.svelte` sets the expanded width with `w-[268px]` (collapsed `w-[72px]`), sticky and full height. Brand block uses `px-5`; nav rows are `h-[42px] px-3` with 14px labels, sub-items are `text-xs`. Labels such as "Learning & Development" and "Off boarding Management" need about 160px of text space; at 268px there is about 174px, so below roughly 250px they would wrap or truncate unless spacing and label size shrink.

## Goals / Non-Goals

**Goals:**
- A thinner sidebar on small laptops that still reads cleanly.
- Large-screen and collapsed layouts unchanged.

**Non-Goals:**
- Auto-collapsing to the icon rail on small screens.
- Changing the navigation structure, search or group behaviour.
- Removing the `--sidebar-w` token or restructuring `AppShell`.

## Decisions

### Decision 1: Stepped widths
Expanded width becomes `w-[240px] xl:w-[256px] 2xl:w-[268px]` (collapsed unchanged). Fixed steps match the app's Tailwind breakpoint approach and the desk side panel change.

### Decision 2: Tighter spacing and 13px labels below `xl`
Brand block `px-5` becomes `px-4 xl:px-5`; top-level nav rows `px-3` become `px-2.5 xl:px-3` and top-level labels `text-[13px] xl:text-sm`. Sub-items are already `text-xs` and keep their sizes. This reclaims roughly 20px of text width at 240px, enough for the longest labels.

### Decision 3: Truncate as a safety net
Label spans get `truncate` (with `min-w-0` on their flex parent) and a `title` with the full text, so any future long label degrades gracefully instead of wrapping.

## Risks / Trade-offs

- 13px top-level labels are slightly smaller than elsewhere on small laptops; chosen over truncating long labels.
- Group rows with chevrons and badges (for example the offboarding count) have less room; verify they do not collide at 240px.
- Sticky positioning and collapse animation depend on the width classes; a quick check that the width transition still looks smooth is needed.
