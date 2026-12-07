## 1. Interactive KPI Filters

- [x] 1.1 Update `src/lib/components/offboarding/OffboardingStats.svelte` to accept `activeFilter: string` and `onSelectFilter: (filterId: string) => void`, rendering interactive click states, active selection highlight rings, and clear filter chips, and verify clicking toggles selection state.

## 2. Multi-Faceted Directory & Micro-Visuals

- [x] 2.1 Update `src/lib/components/offboarding/SeparationDirectory.svelte` with SOP stage filter pills (`All`, `Resignation`, `Clearance`, `Audit`, `Approved`, `Disbursed`) and department blocker selector, and verify multi-criteria filter reactivity.
- [x] 2.2 Add clearance micro-progress indicators (`N/8 Cleared` with department tooltips) and `Open Dossier →` action triggers in `src/lib/components/offboarding/SeparationDirectory.svelte`, and verify table rendering.

## 3. Master-Detail Page Orchestration & Dossier Workspace

- [x] 3.1 Refactor `src/routes/offboarding/+page.svelte` to implement the `viewMode` state machine (`'directory' | 'dossier'`), connecting interactive KPI filter facets and setting the master directory as the default landing view.
- [x] 3.2 Add the dedicated Dossier workspace header in `src/routes/offboarding/+page.svelte` featuring `‹ Back to Directory` breadcrumb navigation, active case indicator, and previous/next employee cycling controls, and verify navigation transitions.
- [x] 3.3 Reorganize operational views in Dossier mode with ergonomic sub-tabbed navigation (8-Dept Clearance Matrix vs. Settlement Top-Sheet), and verify state preservation during employee switching.

## 4. Verification & Diagnostics

- [x] 4.1 Run `npm run check` to verify zero Svelte and TypeScript diagnostic errors.
- [x] 4.2 Live browser validation at `http://localhost:5173/offboarding` testing KPI facet drilldown, multi-criteria filtering, dossier opening/closing, and employee cycling.
