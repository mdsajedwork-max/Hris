## Context

See `proposal.md` for motivation. While the design system primitives (tokens, buttons, inputs, tables, modals) were scaffolded in the previous change, the application shell must now be upgraded to replicate the exact 1:1 production UI visible in the reference screenshots.

## Goals / Non-Goals

**Goals:**
- Implement a 1:1 pixel-perfect Left Sidebar matching the reference screenshots:
  - 60px brand header with `[H]` mark (`#2563EB`, 36×36px, r:10px) and bold "HRIS" wordmark.
  - 40px inset rounded search box ("Search menus...").
  - Multi-level accordion navigation tree with parent collapsibles and active route indicators.
  - Pinned bottom user profile card (`Md Sajed`, `EMPLOYEE` pill, `AVL - NL`).
- Implement a 1:1 pixel-perfect Top Bar Header:
  - Hamburger toggle (`☰`).
  - Dynamic breadcrumb with home icon, folder icons, and active blue page highlight.
  - Sun/Moon light/dark mode switch.
  - Favorites star button with toggleable active state.
  - Theme Accent Color Picker (`[● Blue ⌄]`) with the 8 presets from Section 1.6 of the design system.
- Isolate the component library showcase under `/design-system`, allowing the root application to serve the real product dashboard.

**Non-Goals:**
- Building full functional internal forms or backend endpoints inside the pages (only layout shells and placeholders).

## Decisions

### Decision 1: Multi-Level Reactive Accordion for Sidebar
- **Choice**: Manage open/collapsed state of accordion categories (`selfService`, `leaveMovement`, `tada`, `payslips`) using Svelte 5 `$state` with real-time filtering from the search box.
- **Rationale**: Replicates the exact tree seen across the screenshots while maintaining smooth collapse transitions.

### Decision 2: Accent Preset Token Swapper
- **Choice**: Extend the theme store (`src/lib/stores/theme.svelte.ts`) with an accent switcher. When a preset (Blue, Green, Purple, Red, Orange, Emerald, Cyan, Pink) is selected, update the CSS variables (`--primary`, `--primary-strong`, `--primary-soft`, `--primary-soft-border`) on `document.documentElement`.
- **Rationale**: Directly satisfies the theme accent picker shown in the top-right of all reference screenshots.

### Decision 3: Dynamic Route Breadcrumbs
- **Choice**: Build a `Breadcrumb.svelte` component that inspects the current URL path and maps it to the exact labels and folder icons seen in the screenshots (e.g. `/tada/apply` $\rightarrow$ `Dashboard › Tada › Tadaapply`).
- **Rationale**: Ensures the header is context-aware as users navigate between sections.

### Decision 4: Route Layout Structure
```
src/routes/
├── +layout.svelte              # Root shell with 1:1 Sidebar & Header
├── +page.svelte                # Real HRIS Dashboard shell
├── attendance/+page.svelte     # Attendance placeholder shell
├── leave/
│   └── apply/+page.svelte      # Apply for Leave placeholder shell
├── tada/
│   └── apply/+page.svelte      # Apply for TA/DA placeholder shell
└── design-system/+page.svelte  # Isolated Design System Component Library Showcase
```

## Risks / Trade-offs

- **[Breadcrumb Route Mapping Drift]** → Use a centralized route map for breadcrumb crumbs so any newly added page automatically receives correct icon and path resolution.
