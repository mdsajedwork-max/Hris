## Context

See `proposal.md` for the motivation behind refactoring the `/offboarding` page. The page currently mounts `OffboardingStats`, `ClearancePipeline`, `ClearanceMatrix`, `SettlementTopSheet`, and `SeparationDirectory` sequentially in a single vertical stack. This technical design outlines the information architecture, state coordination, and component composition required to provide a seamless Master-Detail navigation experience.

## Goals / Non-Goals

**Goals:**
- Eliminate vertical scroll gymnastics by making the Separation Directory the primary master view upon page load.
- Enable instantaneous switching between the master directory and an individual employee's case dossier.
- Make the 4 executive KPI cards interactive faceted filters with visual feedback and 1-click reset.
- Support multi-dimensional filtering by SOP Stage, Department Blocker, Unit, and Search Text.
- Embed inline clearance progress indicators (`N/8 Cleared`) with tooltip detail in directory table rows.
- Provide previous/next employee cycling in the Dossier workspace.

**Non-Goals:**
- Backend API or persistent database integration (continues to use typed mock store in `offboardingMockData.ts`).
- Altering the Akij Venture Group (AVG) SOP business logic or calculation formulas.
- Redesigning visual themes or color palettes.

## Decisions

### Decision 1: View-Mode State Machine (`'directory' | 'dossier'`) over Side Drawer
- **Choice**: Implement a reactive view-mode state in `src/routes/offboarding/+page.svelte`: `let viewMode = $state<'directory' | 'dossier'>('directory')`.
- **Rationale**: The 8-department clearance matrix and financial top-sheet are data-dense artifacts requiring substantial screen real estate. Placing them in a side drawer creates severe horizontal cramping. A dedicated Dossier view gives the active case full breathing room, while the Directory view maximizes tabular visibility for enterprise search and filtering.
- **Alternative Considered**: Two-pane split view (40% list, 60% detail). Rejected because on standard 1080p and laptop screens, squeezing 8 departmental cards and earnings/deductions into a 60% pane results in clipped tables and excessive scrolling.

### Decision 2: Reactive KPI Facet Engine with Active State Indicator
- **Choice**: Maintain `activeKpiFilter: 'ALL' | 'CLEARANCE' | 'AUDIT' | 'DISBURSED'` in page state. Passing `activeFilter` and `onSelectFilter` into `OffboardingStats.svelte`.
- **Rationale**: When a user clicks "Pending Clearances (42)", `activeKpiFilter` updates, instantly filtering directory records and illuminating the card with an active border/ring. Clicking the active card again or clicking a "Reset Filter" chip resets `activeKpiFilter` to `'ALL'`.
- **Alternative Considered**: Static routing query params (e.g. `/offboarding?status=clearance`). Svelte 5 reactive local state provides zero-latency client-side filtering without browser history thrashing.

### Decision 3: Multi-Faceted Directory Filter Architecture
- **Choice**: Expand `SeparationDirectory.svelte` with:
  1. `selectedStage: string` filter pills (`All`, `Resignation`, `Clearance`, `Audit`, `GCPO Approved`, `Disbursed`).
  2. `selectedDeptBlocker: string` dropdown (`All Departments`, `Supervisor`, `Admin`, `Store`, `Canteen`, `AEFPS`, `IT`, `HR`, `Finance`).
  3. Inline clearance micro-badge: `clearedCount = rec.clearances.filter(c => c.status === 'Cleared').length`, rendered as a compact badge (e.g. `6/8 Cleared`) with tooltip showing pending departments.
- **Rationale**: Department heads and HR coordinators can immediately pinpoint employees blocked in their specific department without manually clicking through every profile.

### Decision 4: Dossier Header & Employee Cycling Controls
- **Choice**: When in `viewMode === 'dossier'`, render a top control bar above `ClearancePipeline.svelte`:
  - `‹ Back to Directory` action button.
  - Active case position indicator (e.g. `Case 2 of 6`).
  - `‹ Previous Employee` and `Next Employee ›` navigation buttons that cycle through the currently filtered record subset.
- **Rationale**: Enables clearance coordinators to rapidly review and sign off multiple pending cases in sequence without having to jump back to the table for every person.

## Risks / Trade-offs

- **[Risk: User loses their search/filter context when returning from Dossier]**  
  → *Mitigation*: Filter state (`searchQuery`, `selectedUnit`, `selectedStage`, `selectedDeptBlocker`, `activeKpiFilter`) is preserved in parent/directory state, so returning from Dossier retains the exact list and scroll context.
- **[Risk: Accidental navigation without saving]**  
  → *Mitigation*: All clearance authorizations and exit interview submissions update reactive state immediately, so switching between employees never discards progress.
