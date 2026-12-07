## 1. Data Model & Architecture

- [x] 1.1 Create `src/lib/data/offboardingMockData.ts` with TypeScript interfaces for separation cases, 8-department clearance checklists, settlement top-sheet line items, and representative AVG employee records from `tableConvert.com_zv4fwa.md` and verify type compilation

## 2. Core Offboarding Components

- [x] 2.1 Create `src/lib/components/offboarding/OffboardingStats.svelte` for executive clearance KPI cards and verify metrics display
- [x] 2.2 Create `src/lib/components/offboarding/ClearancePipeline.svelte` for the SOP 7-stage horizontal progression stepper and verify stage indicators
- [x] 2.3 Create `src/lib/components/offboarding/ClearanceMatrix.svelte` for the 8-department clearance checklist cards (Supervisor, Admin, Store, Canteen, AEFPS, IT, HR, Finance) and verify status badges
- [x] 2.4 Create `src/lib/components/offboarding/SettlementTopSheet.svelte` for itemized earnings and deductions with dynamic Net Payable calculation and verify calculation accuracy
- [x] 2.5 Create `src/lib/components/offboarding/SeparationDirectory.svelte` for the searchable, unit-filtered separated employee registry and verify search reactivity
- [x] 2.6 Create `src/lib/components/offboarding/ExitInterviewModal.svelte` and `src/lib/components/offboarding/SettlementSlipModal.svelte` and verify modal triggers and layout

## 3. Page Assembly & Verification

- [x] 3.1 Assemble `src/routes/offboarding/+page.svelte` connecting all offboarding components, breadcrumb hierarchy, active record selection, and responsive layout
- [x] 3.2 Run `npm run check` to verify zero TypeScript and Svelte diagnostics errors
- [x] 3.3 Live browser validation at `http://localhost:5173/offboarding` testing clearance interactions, top-sheet preview, exit interview modal, and search filtering
