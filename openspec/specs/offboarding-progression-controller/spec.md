# offboarding-progression-controller Specification

## Purpose
Specifies the interactive state machine, progression controls, dynamic signature syncing, and reactive KPI management for the 7-stage employee separation lifecycle conforming to SOP/AVG/HR/24/005/v1.

## Requirements

### Requirement: Interactive Stage Progression Control
The Case Dossier view SHALL render a contextual Stage Action Controller that displays the current active stage, its responsible department owner, SLA window, and executable transition actions to advance the record from Step 3 (Clearances) to Step 4 (Top-Sheet), Step 5 (IAC Audit), Step 6 (GCPO Sign-Off), and Step 7 (Disbursement & Cheque).

#### Scenario: Advancing through Stages 3 to 7
- **WHEN** an operator has authorized all 8 departmental clearances
- **THEN** Step 3 is marked completed, Step 4 is marked in-progress, and the controller provides an action to submit the top-sheet to IAC, subsequently advancing through IAC approval, GCPO sign-off, and final disbursement.

### Requirement: Interactive SOP Stepper Node Navigation
The 7-stage horizontal stepper SHALL allow users to click on any completed or active stage node to view detailed stage metadata including responsible unit, completion timestamp, SLA deadline, and relevant SOP policy clause.

#### Scenario: Stepper Stage Selection
- **WHEN** a user clicks on a stage node in the stepper
- **THEN** the active view highlights the selected stage and displays contextual details regarding its requirements and approval history.

### Requirement: Real-Time Dynamic Signature Stamping on Settlement Slip
The Settlement Top-Sheet Voucher modal SHALL dynamically evaluate the employee's completed stages and display corresponding verified stamps on the 4 signatory lines:
- Step 4 completed: Prepared By (HR Dept) marked verified.
- Step 5 completed: Checked By (Finance) and Audited & Vetted (IAC) marked verified.
- Step 6 completed: Authorized (GCPO) stamped with executive authorization seal.
- Step 7 completed: Watermark displays "DISBURSED & AUDITED".

#### Scenario: Dynamic Voucher Signatures Based on Stage Completion
- **WHEN** an operator opens the voucher for a record that has reached Step 6 (GCPO Approved)
- **THEN** the bottom signature lines for HR, Finance, IAC, and GCPO all render verified visual indicators with the approver's title and date.

### Requirement: Reactive KPI Metrics Recomputation
The top dashboard KPI counters (Active Separations, Pending Clearances, Ready for Audit, and Total Disbursed) SHALL be derived reactively from the state of all records, updating instantly when an employee advances through workflow stages.

#### Scenario: Live KPI Calculation on Status Progression
- **WHEN** an employee transitions from "In Clearance" to "Ready for Audit" or "Disbursed"
- **THEN** the Pending Clearances, Ready for Audit, and Total Disbursed metric cards update their counts and monetary totals immediately without page reload.

### Requirement: Record Archival and Demo Reset
Once an employee record reaches the "Disbursed" state, the controller SHALL provide an action to "Archive Personal File" as mandated by SOP Clause 6.5, as well as a "Reset Case" action for testing purposes.

#### Scenario: Archiving a Disbursed Record
- **WHEN** an operator clicks "Archive Personal File" on a disbursed record
- **THEN** the record status reflects "Archived", decrements active separation counters, and presents an archival receipt.
