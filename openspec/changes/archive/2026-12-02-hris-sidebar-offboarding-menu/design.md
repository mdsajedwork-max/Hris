## Context

See `proposal.md` for motivation and background.

The sidebar (`src/lib/components/layout/Sidebar.svelte`) currently hosts two primary top-level elements:
1. "Dashboard" (`/`) direct link with `Home` icon
2. "Self Service" collapsible accordion with sub-menu items (Apply Leave, Attendance, Loan/Advance, TADA, etc.)

The user requested adding "Off boarding and Final settlement" as a 3rd top-level menu item (not a sub-menu), with no accompanying page design.

## Goals / Non-Goals

**Goals:**
- Insert "Off boarding and Final settlement" as the 3rd primary navigation item immediately following the "Self Service" accordion block.
- Follow existing top-level menu specifications: `h-[42px]`, `rounded-lg` (8px border radius), active state indicator bar, and `UserMinus` icon.
- Support responsive collapsed state (72px) with centered icon and native `title` tooltip.
- Support client-side search query filtering via `matchesSearch`.

**Non-Goals:**
- Creating pages, routes (`/offboarding/+page.svelte`), or settlement clearance workflows.
- Modifying the "Self Service" accordion or adding nested sub-menus.

## Decisions

### Decision: Top-Level Placement directly below Self Service
- **Choice**: Place the item as a standalone top-level button/link right after the `{#if matchesSearch('Self Service') ...}` block.
- **Rationale**: Keeps the menu hierarchy flat and accessible, adhering strictly to the user specification ("3rd menu not a sub menu").
- **Alternatives considered**: Adding as a sub-item under Self Service (rejected per explicit user instruction).

### Decision: Icon Selection
- **Choice**: Use `UserMinus` from `@lucide/svelte`.
- **Rationale**: Semantically denotes employee separation, offboarding, and clearance clearly without colliding with `LogOut` (which implies user authentication exit) or generic document icons.
- **Alternatives considered**: `LogOut` (confusion with sign-out), `UserX` (connotes deletion/error), `Briefcase` (too generic).

### Decision: Corner Radius & Styling Uniformity
- **Choice**: `h-[42px] px-3 rounded-lg` with `transition-all`.
- **Rationale**: Complies with the 8px corner radius standard updated in change `hris-sidebar-active-corner-radius` and aligns visually with the `Dashboard` top-level link.

## Risks / Trade-offs

- **[Risk]** Route `/offboarding` does not have a dedicated `+page.svelte`.
  - **Mitigation**: This was explicitly specified by the user ("just add the menu no page needs to be designed"). SvelteKit default route handling or future page creation will handle the destination.
- **[Risk]** Long label text ("Off boarding and Final settlement") wrapping on narrow sidebar widths.
  - **Mitigation**: Applied `truncate` to the label container and provided `title="Off boarding and Final settlement"` for full tooltip on hover.
