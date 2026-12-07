## Context

The Left Sidebar component (`Sidebar.svelte`) was scaffolded in `hris-core-layout` with responsive collapsing, basic search, and accordion navigation. Visual analysis comparing our implementation with the enterprise target reference (`media_1789624607143.png`) reveals subtle visual differences in active branch indications, vertical dotted tree connectors, icon glyphs, search input styling, and avatar borders. See `proposal.md` for full motivation.

## Goals / Non-Goals

**Goals:**
- Deliver a pixel-perfect 1:1 visual match with reference screenshot `media_1789624607143.png`.
- Implement the far-left primary blue vertical indicator bar (`w-1 bg-primary`) attached to the active parent group.
- Implement dual-level soft blue pill backgrounds for active ancestor groups (`Self Service`, `Leave & Movement`) and leaf routes (`Apply for Leave`).
- Implement delicate vertical dotted tree connector lines (`border-l border-dotted border-slate-300 dark:border-slate-700`) linking sub-menu items and nested actions.
- Provide 100% accurate icons: athletic running shoe for *Apply for Movement*, feedback bubble (`MessageSquareText`) for *My Performance*, and document tray for *Requests*.
- Refine brand header (remove redundant `<` button) and search box (subtle 1px border, rounded-10px).
- Add signature soft blue outer ring (`ring-4 ring-blue-100 dark:ring-blue-900/30`) to the user profile avatar.

**Non-Goals:**
- Modifying route logic or backend data contracts.
- Altering the topbar header or main canvas layouts.
- Altering mobile drawer navigation behaviors.

## Decisions

### Decision 1: Active Branch & Vertical Indicator Bar
- **Choice**: The active parent group (`Self Service`) when housing the active route will feature a `relative` wrapper with an `absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-sm` vertical accent bar, and its pill button will carry `bg-primary-soft text-primary font-semibold`.
- **Rationale**: This matches the reference screenshot where the vertical blue bar is anchored directly against the left border of the sidebar container, while the pill button itself has margin and rounded corners.
- **Alternatives Considered**: Using `border-l-4` on the pill itself; discarded because the reference bar spans the full left margin of the sidebar, not inset inside the pill.

### Decision 2: Vertical Dotted Tree Connector Lines
- **Choice**: Structure nested submenus inside `relative ml-5 pl-3 border-l border-dotted border-slate-300 dark:border-slate-700 space-y-1`.
- **Rationale**: Dotted border on the left margin provides an ultra-clean, lightweight tree structure without extra SVG overhead or complicated positioning math.
- **Alternatives Considered**: SVG tree paths or solid borders; discarded because the reference uses standard delicate dotted guides (`border-dotted`).

### Decision 3: Iconography Replacements & Sneaker Glyph
- **Choice**:
  - *Apply for Movement*: Replace `Footprints` with an athletic running shoe icon with sole and laces. We will create a clean, modern SVG icon following Lucide's 24x24 grid, 2px stroke, round caps/joins.
  - *My Performance*: Replace `BarChart3` with `MessageSquareText` (speech bubble with dialogue lines).
  - *Requests*: Use `Inbox` or `Files` matching the reference document tray glyph.
- **Rationale**: Directly honors the user's specific request and pixel-level comparison.

### Decision 4: Reactive Active-Hierarchy Computation
- **Choice**: Implement helper functions / runes to determine branch activity:
  ```ts
  let isSelfServiceActive = $derived(
    currentPath.startsWith('/leave') ||
    currentPath.startsWith('/movement') ||
    currentPath.startsWith('/attendance') ||
    currentPath.startsWith('/meals') ||
    currentPath.startsWith('/tada') ||
    currentPath.startsWith('/payslips')
  );
  let isLeaveMovementActive = $derived(
    currentPath.startsWith('/leave') || currentPath.startsWith('/movement')
  );
  ```
- **Rationale**: Ensures that whether the user is on `/leave/apply` or `/movement/apply`, the parent (`Self Service`) and child parent (`Leave & Movement`) both automatically illuminate with soft blue pills and vertical indicators.

### Decision 5: Header and User Card Refinements
- **Choice**:
  - In brand header: Remove the `<` ChevronLeft button. Retain only the `[H]` rounded badge and bold `HRIS` title.
  - In user profile card: Add `ring-4 ring-blue-100 dark:ring-blue-900/30 border border-border-default` to the avatar. Remove the developer section from the sidebar to match production UI.
- **Rationale**: Matches reference screenshot directly.

## Risks / Trade-offs

- **[Risk] Custom sneaker SVG icon might look inconsistent with Lucide icons** → *Mitigation*: Design the SVG strictly adhering to Lucide guidelines (24x24 viewBox, stroke="currentColor", stroke-width="2", stroke-linecap="round", stroke-linejoin="round").
- **[Risk] Accordion toggles interfering with active state** → *Mitigation*: Ensure that clicking a leaf route automatically keeps the active branch expanded by default.
