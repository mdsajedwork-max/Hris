## Why

The current Offboarding & Final Settlement page (`/offboarding`) presents a severe Master-Detail inversion: individual clearance cards, pipeline stepper, and financial settlement breakdown are placed at the very top for an arbitrary default employee, while the searchable directory of all employees is buried 1,200px below the fold. Users must perform disorienting vertical "scroll gymnastics" to locate a separated employee, click inspect, and scroll all the way back up to view results. Additionally, KPI metrics are inert dead-ends instead of interactive filters, and filtering lacks vital facets (SOP stage, blocking department, SLA deadline). 

Refactoring the page into an intuitive Master-Detail architecture with interactive faceted KPIs, dual workspace navigation (Directory View ↔ Focused Case Dossier), and multi-criteria data discovery will streamline HR clearance triage, audit verification, and departmental processing.

## What Changes

- **Master-Detail Restructuring**: Elevate the Separation Directory to the top-level focal point of the page, eliminating the buried-table problem.
- **Dual-Mode Workspace (Directory ↔ Focused Dossier)**:
  - **Directory / Queue View**: High-density master table featuring rich search, multi-faceted filtering, clearance micro-progress indicators (e.g., `6/8 Cleared`), and direct `Open Dossier →` actions.
  - **Case Dossier View**: Dedicated, uncluttered workspace for the active employee featuring breadcrumbs (`‹ Back to Separation Directory`), Previous/Next employee switchers, the 7-stage SOP stepper, and tabbed operational panels (`[8-Dept Clearance Matrix]`, `[Settlement Top-Sheet]`, `[Exit Interview & Handover]`, `[Audit & Voucher]`).
- **Interactive KPI Facets**: Convert top executive KPI cards into live interactive filters (e.g., clicking "Pending Clearances" immediately filters the queue to employees with active departmental holds, with active ring highlighting and quick reset).
- **Multi-Faceted Data Discovery**:
  - Filter by SOP Stage (`All Stages`, `Resignation & Notice`, `Dept Clearance`, `Ready for Audit`, `GCPO Approved`, `Disbursed`).
  - Filter by Department Blocker (e.g., employees waiting on `IT`, `Admin`, `Canteen`, or `Finance`).
  - Filter by SLA Status (`All`, `Ending in < 7 Days`, `Settlement Due > 30 Days`).
- **Inline Clearance Micro-Visuals**: Render mini progress badges in directory rows showing `N/8 Cleared` with departmental hover tooltips, allowing coordinators to spot bottlenecks at a glance.
- **Quick Switcher & Keyboard Flow**: Add quick navigation controls to jump between employees without losing context.

## Capabilities

### New Capabilities
- `offboarding-workspace-navigation`: Defines the Master-Detail information architecture, interactive KPI faceted filtering, view-mode switching between the directory queue and active case dossier, multi-attribute search and filtering, and inline clearance progress indicators.

### Modified Capabilities
<!-- None. No existing specs are modified. -->

## Impact

- **Affected Components**:
  - `src/routes/offboarding/+page.svelte`: Orchestrates the view modes (Directory vs. Dossier), active KPI filters, and deep-dive employee selection.
  - `src/lib/components/offboarding/OffboardingStats.svelte`: Updated with interactive selection states, active badge rings, and click handlers.
  - `src/lib/components/offboarding/SeparationDirectory.svelte`: Enhanced with stage filter pills, department blocker dropdown, inline micro-progress indicators, and `Open Dossier` triggers.
  - `src/lib/components/offboarding/ClearancePipeline.svelte`: Enhanced with breadcrumb navigation back to directory, quick prev/next case switchers, and tabbed panel switching.
- **Dependencies**: No external npm packages required; utilizes existing Lucide icons, Svelte 5 runes, and Tailwind CSS design tokens.
