## Why

The current Left Sidebar component (`Sidebar.svelte`) has functional routing and accordion hierarchy, but visually deviates from the target enterprise design reference in several critical visual details: active navigation indicators, multi-level active pill backgrounds, tree connector lines, accurate iconography, header alignment, and bottom user profile card styling. Achieving a pixel-perfect 1:1 match is required to establish visual consistency and enterprise UX quality across the application.

## What Changes

- **Active Navigation Tree & Hierarchy**:
  - Add far-left 3.5px vertical primary blue indicator bar attached to the active top-level group (`Self Service`).
  - Implement dual-level soft blue pill backgrounds for active ancestor groups (`Self Service`, `Leave & Movement`) and leaf routes (`Apply for Leave`).
  - Introduce delicate vertical dotted tree connector lines (`border-l border-dotted border-slate-300`) linking sub-menu items and nested child items under open parent groups.
- **Iconography 1:1 Accuracy**:
  - Replace the footprints icon for *Apply for Movement* with a precise athletic sneaker/shoe icon.
  - Update the *My Performance* icon from a bar chart to a dialogue/speech feedback bubble (`MessageSquareText`).
  - Update the *Requests* icon to match the document tray / request drawer glyph in the reference design.
- **Header & Search Box Polish**:
  - Remove the redundant chevron collapse button `<` from the brand header block (sidebar collapse is controlled exclusively via the topbar hamburger toggle).
  - Restyle the menu search box with a subtle 1px border (`border border-slate-200 dark:border-slate-800`), refined 10px corner radius, and soft surface background.
- **User Profile Card Micro-Refinements**:
  - Add the signature soft blue outer ring (`ring-4 ring-blue-100 dark:ring-blue-900/30`) to the user avatar circle.
  - Remove the development-only "Developer & Specs" link section from the production sidebar (accessible via direct URL `/design-system` or an unobtrusive utility trigger).

## Capabilities

### New Capabilities
- `sidebar-navigation`: Comprehensive 1:1 specification for sidebar visual hierarchy, multi-level active state styling, tree connector lines, accurate iconography, and profile card presentation.

### Modified Capabilities
*(None - no existing main specs to modify)*

## Impact

- **Affected Code**: `src/lib/components/layout/Sidebar.svelte`.
- **APIs & Dependencies**: Uses `@lucide/svelte` with custom SVG path for shoe/sneaker icon if necessary; uses Tailwind CSS utility classes and design system tokens.
- **Breaking Changes**: None. Navigation routes and existing reactive bindings (`collapsed`, `currentPath`) remain fully backwards compatible.
