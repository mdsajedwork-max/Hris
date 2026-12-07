# offboarding-clearance-management Specification

## Purpose
Delivers the enterprise Off boarding and Final settlement module to coordinate employee separation workflows, multi-department clearances, exit interviews, and settlement top-sheet calculations according to AVG SOP guidelines.

## Requirements

### Requirement: Executive Clearance Metric KPIs
The offboarding module SHALL render summary KPI cards providing high-level operational visibility into ongoing separations.

#### Scenario: Displaying clearance counters
- **WHEN** the user navigates to `/offboarding`
- **THEN** metric cards display Active Separations, Pending Clearances, Ready for Audit, and Total Disbursed this month with distinct status accent badges

### Requirement: Multi-Department Clearance Stepper and Matrix
The offboarding module SHALL display the sequential clearance pipeline and departmental checklist matrix corresponding to the 8 required departments in the enterprise SOP (Supervisor, Admin, Store, Canteen, AEFPS, IT, HR, Finance).

#### Scenario: Visualizing SOP workflow stages
- **WHEN** the user views the active separation workflow
- **THEN** the system displays a multi-stage stepper tracking progress from Resignation to HR Acceptance, Department Clearances, Top-Sheet Calculation, IAC Audit, GCPO Approval, and Final Disbursement

#### Scenario: Department clearance status detail
- **WHEN** the user reviews department clearance cards
- **THEN** each department displays its clearance status (Cleared, Pending, or Due/Damage Noted), responsible unit name, and documented remarks

### Requirement: Settlement Top-Sheet Calculation
The offboarding module SHALL compute and display an itemized settlement top-sheet reflecting all eligible earnings and mandatory deductions.

#### Scenario: Real-time top-sheet calculation
- **WHEN** an employee settlement is evaluated
- **THEN** the top sheet aggregates earnings (unpaid pro-rata salary, leave encashment, gratuity, WPPF) and subtracts deductions (canteen balances, IT damage valuations, notice shortages, loan adjustments) to calculate the exact Net Payable amount

### Requirement: Separation Directory and Registry
The offboarding module SHALL provide a searchable, filterable registry of separated and in-clearance personnel matching the enterprise dataset schema.

#### Scenario: Searching employee separation records
- **WHEN** the user enters an employee code, enroll ID, or name into the search field
- **THEN** the registry table updates immediately to display matching separated records

#### Scenario: Filtering by business unit or department
- **WHEN** the user selects a unit filter (e.g., AFBL, ADL)
- **THEN** the table displays only employees belonging to the selected unit

### Requirement: Interactive Exit Interview and Settlement Modals
The system SHALL provide interactive modal interfaces for completing the mandatory exit interview and inspecting the official settlement payment slip.

#### Scenario: Opening exit interview questionnaire
- **WHEN** the user clicks the exit interview action
- **THEN** a structured modal displays questions covering reason for leaving, company culture ratings, and handover confirmation

#### Scenario: Previewing official settlement slip
- **WHEN** the user clicks the settlement top-sheet action
- **THEN** a formal settlement summary modal opens with bank account transfer details and itemized payout ledger
