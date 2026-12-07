## Why

Currently in `Sidebar.svelte`, the submenu container under `Self Service` and nested containers under `Leave & Movement` lack right margin constraints (`mr-3`). Because the child buttons use `w-full`, their right boundaries bulge outward by 12px past the parent `Self Service` and `Dashboard` rows, touching the right edge of the sidebar and misaligning the chevron indicator icons. To match the reference design (`media_1789626611656.png`), all menu and submenu items must terminate at the exact same 12px right margin, forming an equal right gap and a single aligned vertical column for all right-hand chevrons.

## What Changes

- **Right Margin & Boundary Alignment**:
  - Add `mr-3` (12px) right margin to the `Self Service` expanded sub-items tree container.
  - Constrain nested child containers (e.g. `Leave & Movement`, `TA/DA`, `Payslips`) to terminate flush with the 12px boundary.
  - Ensure all items across Level 0 (top-level), Level 1 (submenus), and Level 2 (nested actions) have an identical 12px right margin from the sidebar border.
  - Vertically align all right-aligned chevron icons (`ChevronDown`) in a single straight vertical axis.

## Capabilities

### New Capabilities
- `sidebar-item-alignment`: Specification defining the horizontal right-margin uniformity, equal right-side gap, and vertical alignment of chevron controls across all menu hierarchy levels.

### Modified Capabilities
*(None - no existing main specs to modify)*

## Impact

- **Affected Code**: `src/lib/components/layout/Sidebar.svelte`.
- **APIs & Dependencies**: Tailwind CSS margin utility classes (`mr-3`, `mr-0`). No external dependencies or breaking changes.
