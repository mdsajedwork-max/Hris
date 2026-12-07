## ADDED Requirements

### Requirement: Per-case clearance progress

Checklist progress within a department clearance SHALL belong to the case it was entered on and SHALL NOT appear on other cases.

#### Scenario: Switching cases
- **WHEN** the user ticks the ID badge check on case A and navigates to case B
- **THEN** case B's ID badge check is unticked, and returning to case A shows it still ticked

### Requirement: Single next action

The dossier SHALL present one primary next action for the current SOP stage, and other entry points to the same action SHALL be secondary.

#### Scenario: Stage in progress
- **WHEN** a case is at an in-progress stage
- **THEN** the stage panel shows exactly one primary action button for that stage

### Requirement: Checklist departments clear without an extra unlock

When all checks of a checklist department are ticked, its Clear action SHALL be enabled without further steps.

#### Scenario: All checks ticked
- **WHEN** both IT checks are ticked
- **THEN** the IT Clear action is enabled

### Requirement: Confirmation on approval stages

Advancing the audit, GCPO sign-off and disbursement stages, and archiving, SHALL require an explicit confirmation naming the case and the action.

#### Scenario: Advance to GCPO sign-off
- **WHEN** the user clicks the advance action for the audit stage
- **THEN** a confirmation shows the employee and stage; the stage advances only after confirming, and cancelling changes nothing
