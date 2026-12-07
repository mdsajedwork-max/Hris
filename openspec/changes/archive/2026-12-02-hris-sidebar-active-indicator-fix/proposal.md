## Why

In `Sidebar.svelte`, the primary blue vertical active indicator bar currently stretches vertically down the entire expanded accordion tree (~350px) because it was positioned within a wrapper element that contained both the top-level button and its expanded child items. In the target reference design (`media_1789625562452.png`), the vertical active bar must be strictly confined to the `Self Service` row header (~40px height), ending at the bottom edge of the top-level button pill without encroaching on the sub-items or dotted tree connector lines.

## What Changes

- **Active Indicator Bar Scoping & Height**:
  - Confine the vertical primary blue indicator bar (`w-[3.5px] bg-primary rounded-r-sm`) strictly to the `Self Service` button row (~40px).
  - Separate the top-level button row wrapper from the expanded sub-items container so child accordion items do not cause the indicator bar to stretch.
  - Maintain the dotted vertical connector line below `Self Service` cleanly without any overlapping blue bar.

## Capabilities

### New Capabilities
- `sidebar-active-indicator`: Requirement and scenario defining the vertical height constraint, positioning, and visual confinement of the sidebar's top-level active branch indicator bar.

### Modified Capabilities
*(None - no existing main specs to modify)*

## Impact

- **Affected Code**: `src/lib/components/layout/Sidebar.svelte`.
- **APIs & Dependencies**: Tailwind CSS positioning classes (`h-[40px]`, `w-[3.5px]`). No external dependencies or breaking changes.
