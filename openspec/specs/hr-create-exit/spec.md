# hr-create-exit Specification

## Purpose
Lets HR create a resignation on behalf of an employee who cannot or does not use the self-exit screens, with the same rules and flow as the employee's own submission.

## Requirements

### Requirement: Create an exit entry point
The Exit Desk board SHALL show a **Create an exit** button in the same row as the month slider, opening a full page and not a modal. It SHALL be available to HR only.

#### Scenario: Open
- **WHEN** HR clicks Create an exit
- **THEN** the create page opens with the three steps Employee, Exit and Review

### Requirement: Choose the employee
Step one SHALL let HR pick the employee and then show the employee's master data read-only. Employees who already have an active case SHALL be disabled with the reason shown.

#### Scenario: Active case
- **WHEN** HR opens the employee list
- **THEN** an employee with an active case is listed but cannot be chosen

### Requirement: Skipped checks
The create flow SHALL NOT require the "details are correct" confirmation, SHALL NOT offer the correction report, and SHALL NOT require the signed resignation letter. HR MAY attach a scan or tick that the paper letter is on file.

#### Scenario: No confirmation
- **WHEN** HR continues from step one with an employee chosen
- **THEN** no confirmation checkbox blocks them

### Requirement: Same rules for notice and dates
Step two SHALL apply the same notice rule, requested last working day, shortfall estimate, off-day attendance note and mandatory reason as the employee form.

#### Scenario: Shortfall
- **WHEN** HR sets a last day earlier than the notice period ends
- **THEN** the shortfall days and estimated deduction are shown

#### Scenario: Missing reason
- **WHEN** HR continues without a reason
- **THEN** the step shows an error

### Requirement: HR attestation
The Review step SHALL replace the typed-name signature with one attestation that the employee asked HR to submit the resignation, which SHALL be required to submit.

#### Scenario: Not attested
- **WHEN** HR submits without the attestation
- **THEN** submission is blocked with an error

### Requirement: Resulting case
Submitting SHALL create one case for the employee, already past Routing, awaiting HR acceptance, with its activity log recording "HR submitted on behalf of {name}". The employee's own signature fields SHALL be marked as submitted by HR.

#### Scenario: Created
- **WHEN** HR submits
- **THEN** the case exists at HR acceptance and the Exit Desk Accept tab lists it

#### Scenario: One active case
- **WHEN** the employee already has an active case at submit time
- **THEN** no second case is created and HR is told why

### Requirement: Seamless submit transition
After submit the page SHALL play the same sequence as the employee's submission: the hero floods blue, the form slides under the hero, the hero text changes, and the HR case workspace unrolls in place, then the address becomes the case link. With reduced motion the swap SHALL be immediate.

#### Scenario: Animation
- **WHEN** HR submits
- **THEN** the transition plays and the workspace opens without a hard page jump

### Requirement: Same visual language
The create page SHALL use the offboarding design language: hero card, amber summary panel, stepper, merged-border grids, theme tokens.

#### Scenario: Dark theme
- **WHEN** the dark theme is active
- **THEN** the page remains legible
