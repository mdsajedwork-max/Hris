# clearance-barriers Specification

## Purpose
Enforces contextual validation barriers, prerequisite gating, liability resolution selectors, and asset checklists on offboarding clearance cards to prevent invalid or premature authorizations.

## Requirements

### Requirement: Dues and Monetary Liabilities Resolution Barrier
When a departmental unit has an outstanding financial balance or damage recovery (e.g., AEFPS grocery credit balance), the system SHALL NOT allow a direct one-click authorization. The card SHALL present an inline resolution selector allowing the operator to designate whether the due is deducted from the settlement top-sheet or settled via cash/money receipt.

#### Scenario: Clearance card with outstanding dues presents resolution picker
- **WHEN** the user views a department clearance card that has `duesAmount > 0` or damage liability
- **THEN** the card displays an inline liability alert with options to deduct from settlement or mark cash receipt, with an explicit "Confirm Resolution & Authorize" button

#### Scenario: Authorizing resolution marks due as settled
- **WHEN** the user confirms the resolution selection
- **THEN** the department status transitions to `Cleared`, the badge reflects `Cleared (Deducted)`, and the resolution note is recorded

### Requirement: Mandatory Exit Interview Gating for HR Clearance
In accordance with SOP Clause 3.3, HR & Personnel clearance SHALL be strictly gated by the completion of the employee's exit interview.

#### Scenario: HR clearance button gated when exit interview is unsubmitted
- **WHEN** `record.exitInterviewSubmitted` is false
- **THEN** the HR card displays an action button `Complete Exit Interview First`, and direct clearance authorization is blocked

#### Scenario: HR clearance unlocks after exit interview submission
- **WHEN** the exit interview modal is completed and submitted
- **THEN** the HR clearance card updates its status and enables the `Authorize HR Clearance ✓` action

### Requirement: Sequential Dependency Lock for Finance Clearance
In accordance with SOP Clauses 6.6.2, 7.9, and 7.10, the Finance & Accounts department SHALL NOT be authorized until all 7 prior operational clearance units (Supervisor, Admin, Store, Canteen, AEFPS, IT, and HR) have been cleared.

#### Scenario: Finance clearance locked while operational units are pending
- **WHEN** any of the other 7 department clearance units is in `Pending` or `Action Required` status
- **THEN** the Finance clearance button is disabled and displays a locked indicator stating the pending upstream dependencies

#### Scenario: Finance clearance unlocks when all 7 operational units are cleared
- **WHEN** all 7 prior operational department clearances reach `Cleared` status
- **THEN** the Finance clearance card unlocks and enables the `Authorize Finance Clearance →` action

### Requirement: Department Asset and Physical Handover Checklists
Departments responsible for physical asset recovery (Admin, IT, Store, Supervisor) SHALL provide contextual checklist items that must be verified before the authorization action becomes active.

#### Scenario: Admin and IT cards require checking all verification items before authorization
- **WHEN** a department card with mandatory checklist items (such as ID badge surrender, laptop inspection, and email deactivation) is displayed in pending state
- **THEN** the authorization button remains disabled until all checklist items for that department are toggled to checked
