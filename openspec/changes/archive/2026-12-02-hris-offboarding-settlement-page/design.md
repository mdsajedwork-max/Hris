## Context

See `proposal.md` for motivation and background.

The `/offboarding` route is now linked as the 3rd primary navigation item in `Sidebar.svelte`. The target implementation must comply with Akij Venture Group's official Standard Operating Procedure (`SOP/AVG/HR/24/005/v1-595`) documented in `policy final se (4).md` and reflect enterprise separation records from `tableConvert.com_zv4fwa.md`.

## Goals / Non-Goals

**Goals:**
- Deliver a state-of-the-art `/offboarding` page that brings complete operational clarity to employee separations and final settlement.
- Implement 4 primary modules:
  1. Executive Clearance KPIs (Active cases, pending clearances, audit backlog, monthly disbursements).
  2. Multi-Department SOP Pipeline Stepper and 8-Department Clearance Matrix (Supervisor, Admin, Store, Canteen, AEFPS, IT, HR, Finance).
  3. Settlement Top-Sheet with dynamic earnings (salary, leave encashment, gratuity, WPPF) and deductions (canteen, IT damage, notice shortage, loans) calculating net payable.
  4. Separation Directory with search, unit filter, and status badges.
- Include interactive modals for the Mandatory Exit Interview and Official Settlement Top-Sheet Slip.
- Adhere strictly to the workspace design system (18px max page padding, `rounded-xl` cards, `rounded-lg` badges, dark/light theme parity).

**Non-Goals:**
- Modifying backend server endpoints or live database connections (structured reactive Svelte 5 data models will simulate full operational workflows).
- Modifying other unrelated navigation routes or layouts.

## Decisions

### Decision: Component Architecture & Modularity
- **Choice**: Decompose the page into dedicated components in `src/lib/components/offboarding/`:
  - `OffboardingStats.svelte`: KPI cards.
  - `ClearancePipeline.svelte`: SOP 7-stage horizontal progression stepper.
  - `ClearanceMatrix.svelte`: 8-department clearance checklist cards with dues and remarks.
  - `SettlementTopSheet.svelte`: Itemized calculation card showing earnings, deductions, and net cheque.
  - `SeparationDirectory.svelte`: Searchable table of separated employees.
  - `ExitInterviewModal.svelte`: Modal questionnaire for exit feedback.
  - `SettlementSlipModal.svelte`: Printable formal AVG settlement voucher.
- **Rationale**: Keeps `src/routes/offboarding/+page.svelte` declarative and clean (under 80 lines) while isolating component state.

### Decision: Data Grounding in AVG Enterprise Records
- **Choice**: Structure `src/lib/data/offboardingMockData.ts` with real AVG employee profiles (`Md. Ashikur Rahman` R370, `Md. Raihan Kabir` R112, `Md. Asrif Hossain` R505, etc.), realistic salary metrics, gratuity formulas (service > 5 yrs), and departmental dues.
- **Rationale**: Connects the prototype immediately to real business operations rather than generic dummy data.

### Decision: Reactive Selection & Calculation
- **Choice**: Allow users to click any employee in the directory to inspect their specific clearance pipeline, department checklist, and settlement top-sheet.
- **Rationale**: Enables both executive macro-visibility and individual micro-clearance tracking without page reloads.

## Risks / Trade-offs

- **[Risk]** The complete registry file (`tableConvert.com_zv4fwa.md`) contains nearly 30,000 rows, which would lag client rendering if loaded entirely into the DOM.
  - **Mitigation**: Curate a rich, diverse subset of ~20 representative records across Corporate, Factory, and Regional stations with instant client search and filter.
- **[Risk]** Multi-department clearance complexity can clutter the viewport.
  - **Mitigation**: Use a balanced responsive grid (`grid-cols-1 lg:grid-cols-12`) placing the Clearance Matrix on the left (7 cols) and Settlement Top-Sheet on the right (5 cols).
