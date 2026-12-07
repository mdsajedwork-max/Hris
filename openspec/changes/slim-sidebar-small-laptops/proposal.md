## Why

The expanded left sidebar is a fixed 268px at every screen size. On small laptops (1024-1279px) that is about a quarter of the screen, squeezing the page content even after the desk side panel was slimmed. The sidebar needs to be thinner on small laptops without becoming cramped or hard to read.

## What Changes

- Make the expanded sidebar width responsive: 240px at `lg` (1024px+), 256px at `xl` (1280px+), 268px at `2xl` (1536px+, unchanged).
- On narrower widths, tighten spacing slightly (brand block and nav item horizontal padding) and use 13px top-level labels, so the longest labels ("Learning & Development", "Off boarding Management") still fit on one line at 240px.
- Add an ellipsis with a tooltip (`title`) as a fallback for any label that still does not fit.
- The collapsed 72px rail and the sidebar's behaviour (collapse toggle, groups, search) are unchanged. Auto-collapsing to the rail on small laptops is explicitly not done, to avoid icon-only navigation.

## Capabilities

### New Capabilities
- `app-sidebar-width`: How wide the expanded sidebar is across screen sizes and how it spaces and truncates its labels.

### Modified Capabilities

## Impact

- `src/lib/components/layout/Sidebar.svelte` (width, padding and label size classes).
- Possibly the unused `--sidebar-w` token in `src/lib/styles/tokens.css` stays as is (only the Tailwind classes drive width).
- Page content gains about 28px at 1024-1279px and 12px at 1280-1535px; layouts at 1536px+ are unchanged.
