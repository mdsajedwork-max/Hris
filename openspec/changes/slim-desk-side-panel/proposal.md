## Why

The left amber panel ("Needs you", "Due soon", and similar) in the shared desk frame is a fixed 320px wide from 1024px up. On smaller laptops (1024-1366px) it takes up to a third of the screen and squeezes the main content, such as the course card grid. Because the frame is a shared component, the problem repeats on every desk page.

## What Changes

- Make the side panel's width responsive in the shared desk frame: 240px at `lg` (1024px+), 288px at `xl` (1280px+), 320px at `2xl` (1536px+, unchanged from today).
- Reduce the panel's own horizontal padding on narrower widths (`px-4`, `px-6` from `xl`) so content is not cramped at 240px.
- No per-page changes: the fix lives in the shared components and applies to every page that uses the desk frame.

## Capabilities

### New Capabilities
- `desk-side-panel`: How wide the shared desk frame's left panel is across screen sizes and how it pads its content.

### Modified Capabilities

## Impact

- `src/lib/components/exit-cases/DeskShell.svelte` (grid column widths).
- `src/lib/components/self-exit/shared/AmberPanel.svelte` (horizontal padding).
- Affects all 18 pages that use `DeskShell` (learner dashboard, My Courses, exit desks and others); layouts at 1536px+ and below 1024px are unchanged.
