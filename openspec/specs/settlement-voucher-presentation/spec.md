# settlement-voucher-presentation Specification

## Purpose
Defines the presentation requirements, layout geometry, typography, and print-ready compliance structure for the Settlement Top-Sheet Voucher modal in offboarding.

## Requirements

### Requirement: Modal Canvas Width and Unconstrained Bank Name Presentation
The Settlement Top-Sheet Voucher modal container SHALL provide adequate horizontal width (`max-w-3xl` / 768px on desktop) ensuring multi-word banking institutions (such as "Islami Bank Bangladesh Limited") render on an uncrowded line without awkward single-word wrapping.

#### Scenario: Bank Name Formatting Without Orphaned Line Wrapping
- **WHEN** viewing the settlement voucher for an employee with a lengthy bank name
- **THEN** the modal body accommodates the full bank name with natural text wrapping and no awkward orphaned single words.

### Requirement: Employee and Tenure Metadata Partitioning
The voucher metadata SHALL be partitioned into two distinct logical groupings: (1) Employee Identity & Service Tenure, and (2) Disbursement Channel & Banking Information. Field values for dates (including Last Working Day) MUST be displayed in neutral text styling rather than alarmist red or error colors.

#### Scenario: Neutral Tenure Presentation and Two-Cluster Grouping
- **WHEN** an auditor inspects the employee tenure section of the voucher
- **THEN** the Last Working Day is displayed in clean neutral typography, and banking information is distinctly grouped beside personnel data.

### Requirement: Dual Financial Ledger Symmetrical Structure
The earnings and recoveries breakdown tables SHALL maintain clear spatial separation between item descriptions and currency amounts in table headers. Line items MUST display currency amounts in tabular monospace figures (`font-mono`). Zero-value deductions (`৳ 0`) MUST be rendered in muted text (`opacity-50`) to provide instant visual triage for active recoveries.

#### Scenario: Financial Column Header Alignment and Muted Zero Deductions
- **WHEN** reviewing the recoveries ledger table
- **THEN** the header "PARTICULARS OF RECOVERIES" and "AMOUNT (BDT)" have distinct horizontal spacing, and active non-zero deductions are immediately distinguishable from zero-value items.

### Requirement: Executive Net Payable Summary Card
The Net Settlement Amount Payable highlight card SHALL feature bold monospace typography in official emerald status styling (`text-status-present-text`), an internal vertical status accent bar, and an official audit verification badge (`Passed for Final Disbursement`).

#### Scenario: Emerald Monospace Hero Amount and Verification Seal
- **WHEN** the net payable card is displayed on the voucher
- **THEN** the figure is rendered in prominent emerald monospace font, accompanied by a verified disbursement seal and route details.

### Requirement: Standardized 4-Signatory Approval Block
The lower section of the voucher SHALL render four equally spaced signature sign-off boxes conforming to SOP/AVG/HR/24/005/v1 compliance, providing at least 44px of vertical signing height with clear role and department labels.

#### Scenario: High-Fidelity SOP Signatory Formatting
- **WHEN** printing or reviewing the voucher for final sign-off
- **THEN** the four signatory blocks (Prepared By, Checked By, Audited & Vetted, Authorized) provide adequate signature clearance and clean dashed lines without overlapping label text.
