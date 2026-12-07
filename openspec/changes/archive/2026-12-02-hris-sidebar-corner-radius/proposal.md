# Proposal: Refine Sidebar Menu Item Corner Radius to 8px

## Why

In the Left Sidebar (`Sidebar.svelte`), active and hover menu item pills across top-level links (`42px`), submenu items (`38px`), and leaf navigation items (`34px`) currently use `rounded-xl` (12px border radius). At these item heights, a 12px radius results in an overly pill-shaped/bubbly aesthetic that deviates from the crisp, structured enterprise aesthetic in the target design specification (`media_1789625562452.png`). Refining the radius to `rounded-lg` (8px) establishes a clean, modern, and cohesive look across the entire navigation tree.

## What Changes

- Update all top-level menu navigation links and accordion triggers (`Dashboard`, `Self Service`) from `rounded-xl` to `rounded-lg` (8px / `0.5rem`).
- Update all secondary submenu triggers and navigation links (`My Attendance`, `Meal Planner`, `Leave & Movement`, `Requests`, `TA/DA`, `Payslips`, `My Performance`) from `rounded-xl` to `rounded-lg`.
- Update all tertiary nested leaf navigation links (`Apply for Leave`, `Apply for Movement`, `Apply for TA/DA`, `My TA/DA List`, `Salary Payslip`, `PF Payslip`) from `rounded-xl` to `rounded-lg`.
- Maintain consistent interactive states (active background `bg-primary-soft text-primary font-semibold`, hover `hover:bg-inset hover:text-text-primary`) with the refined 8px corner radius.

## Capabilities

### New Capabilities
- `sidebar-corner-radius`: Defines visual corner radius specifications (8px / `rounded-lg`) for all sidebar navigation interactive items and container states.

### Modified Capabilities

*(None — no prior main specs exist in `openspec/specs/`)*

## Impact

- Affected files: `src/lib/components/layout/Sidebar.svelte`.
- APIs/Dependencies: None. Pure Tailwind CSS class adjustment.
- Visual Impact: Cleaner, more professional enterprise UI with consistent 8px curvature on active and hover states.
