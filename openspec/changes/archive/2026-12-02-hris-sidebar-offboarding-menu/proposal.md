# Proposal: Add Off boarding and Final settlement Top-Level Sidebar Menu

## Why

The enterprise navigation tree requires an accessible entry point for employee clearance, resignation, and settlement operations. Adding "Off boarding and Final settlement" as the 3rd primary top-level menu item directly below "Self Service" fulfills this requirement while keeping the navigation structure organized and consistent with existing primary links.

## What Changes

- Add a 3rd top-level navigation item labeled `Off boarding and Final settlement` directly following the `Self Service` accordion block in `src/lib/components/layout/Sidebar.svelte`.
- Render the item as a primary link with `h-[42px]`, `rounded-lg` (8px border radius), and `px-3` padding matching the `Dashboard` link.
- Use the `UserMinus` icon (`18px`) for offboarding representation.
- Integrate with search filtering (`matchesSearch('Off boarding and Final settlement')`).
- Support collapsed 72px state with centered icon and native tooltip `title="Off boarding and Final settlement"`.
- Set route target to `/offboarding` without designing new pages.

## Capabilities

### New Capabilities
- `sidebar-offboarding-menu`: Top-level navigation entry and interactive styling for Off boarding and Final settlement in the sidebar.

### Modified Capabilities

*(None — no prior main specs exist in `openspec/specs/`)*

## Impact

- Affected files: `src/lib/components/layout/Sidebar.svelte`.
- APIs/Dependencies: Uses existing `@lucide/svelte` icons (`UserMinus`).
- Pages: No new pages or route templates required.
