## 1. KPI Cards Visual Alignment

- [x] 1.1 Update `src/lib/components/offboarding/OffboardingStats.svelte` to apply official icon-tile gradient classes (`grad-blue`, `grad-orange`, `grad-purple`, `grad-green`), standardized typography tokens, and active selection state rings, and verify visual alignment with `DashboardStats.svelte`.

## 2. Directory Toolbar & Table Polish

- [x] 2.1 Standardize search input, department blocker dropdown, and unit switcher pill group to uniform `h-9` height with theme tokens in `src/lib/components/offboarding/SeparationDirectory.svelte`, and verify toolbar vertical alignment.
- [x] 2.2 Refactor directory table headers and cell status badges in `src/lib/components/offboarding/SeparationDirectory.svelte` to use design system semantic status tokens (`status-present`, `status-late`, `status-absent`), and verify styling in light and dark modes.

## 3. Top-Sheet & Clearance Matrix Token Refinement

- [x] 3.1 Refactor Net Settlement Payable highlight container in `src/lib/components/offboarding/SettlementTopSheet.svelte` to an elevated surface card with emerald accent bar (`border-l-4 border-l-status-present`) and theme-adaptive text tokens, and verify light and dark mode appearance.
- [x] 3.2 Update earnings and deduction line items in `src/lib/components/offboarding/SettlementTopSheet.svelte` and clearance cards in `src/lib/components/offboarding/ClearanceMatrix.svelte` to use design system semantic tokens, and verify text contrast.

## 4. SOP Stepper Flow & Dossier Header Polish

- [x] 4.1 Enhance `src/lib/components/offboarding/ClearancePipeline.svelte` step badges and sequence connectors to communicate continuous pipeline progression, and verify responsive layout.
- [x] 4.2 Polish the Case Dossier top header in `src/routes/offboarding/+page.svelte` with refined breadcrumbs, badge weights, and button hover states, and verify interaction flow.

## 5. Verification & Diagnostics

- [x] 5.1 Run `npm run check` to verify zero Svelte and TypeScript diagnostic errors.
- [x] 5.2 Live browser validation at `http://localhost:5173/offboarding` testing visual consistency across light and dark modes.
