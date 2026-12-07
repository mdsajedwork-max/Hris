# offboarding-admin-actions Specification

## Purpose
Lets a Super Admin perform any department's step work for a separation case from one panel while keeping an accountable, per-case record of who did what on behalf of which department.

## Requirements

### Requirement: Act on behalf of any department
The Super Admin SHALL be able to perform every work item and transition in every step. Each action form SHALL show the owner department the action is performed on behalf of and SHALL accept an optional actor name for the department signatory.

#### Scenario: Super Admin clears Canteen
- **WHEN** the Super Admin marks Canteen clearance Cleared
- **THEN** the clearance records performed by "Super Admin", on behalf of "Canteen", with timestamp

### Requirement: Confirmation for irreversible transitions
Completing a step, returning a file, withdrawing/cancelling a case, confirming payment and closing a case SHALL require an explicit confirmation.

#### Scenario: Payment confirmation
- **WHEN** the Super Admin clicks Confirm payment
- **THEN** a confirmation summarising payee, amount and reference is shown before the action is applied

### Requirement: Case activity log
Each case SHALL keep an append-only activity log listing, newest first: timestamp, step, action, performed by, on behalf of, and remarks/query. The log SHALL be viewable from the dossier.

#### Scenario: Return appears in log
- **WHEN** IAC returns the file with a query
- **THEN** the log shows a "Returned to HR" entry with the query text under Step 7

### Requirement: Step reopen by Super Admin
The Super Admin SHALL be able to reopen the most recently completed step of an active case with a mandatory reason; later steps SHALL reset to upcoming and the reopen SHALL be logged.

#### Scenario: Reopen top sheet
- **WHEN** the Super Admin reopens Step 5 while Step 6 is in progress with reason "Tax correction"
- **THEN** Step 5 is in progress, Step 6 is upcoming, and the log records the reopen with the reason
