# self-exit-resignation Specification

## Purpose
Defines how an employee submits a resignation in the self-exit module per the FRD: read-only master data, rule-based notice period, requested last working day, signed letter, and the rules for one active case and withdrawal.

## Requirements

### Requirement: Three-step resignation form
The system SHALL present the resignation form as three steps: You, Exit, Review and sign. Handover SHALL NOT be a step of the form.

#### Scenario: Step list
- **WHEN** the employee opens the form
- **THEN** the stepper shows You, Exit and Review and sign, in that order

### Requirement: Read-only employee master data
The You step SHALL show, read-only and prefilled from the employee master: name, designation, department, unit, enroll, employee code, job station, mobile, email, job type and joining date, plus the submission date. The employee SHALL be able to flag a data correction to HR with a note; flagging SHALL NOT edit the data.

#### Scenario: Prefilled fields
- **WHEN** the You step is shown
- **THEN** all listed fields are displayed as text, not inputs

#### Scenario: Correction flagged
- **WHEN** the employee reports a wrong field with a note
- **THEN** the correction request is recorded for HR and shown on the request, and the form can still be continued

### Requirement: Route and category
The system SHALL derive the employee's route (Corporate, Factory or Sales) from their job station and a management-grade flag from their grade, and SHALL NOT ask the employee for either. The route SHALL select the clearance form variant; management grade (Management and TSM and above) SHALL require a handover-takeover form.

#### Scenario: Sales employee
- **WHEN** the employee's job station is a sales station
- **THEN** the request uses the Sales route and the Sales routing and clearance rows

#### Scenario: Management grade
- **WHEN** the employee is Management or TSM and above
- **THEN** the handover task requires the handover-takeover form

### Requirement: Rule-based notice period
The system SHALL take the required notice days from configurable rules by job type and SHALL show them read-only. The employee SHALL enter a requested last working day. The system SHALL show required, served and shortfall days and, when there is a shortfall, an estimate of the pro-rata notice deduction and the statement that HR decides how it is handled.

#### Scenario: Full notice
- **WHEN** the requested last working day gives served days at or above required days
- **THEN** shortfall is zero and no deduction is shown

#### Scenario: Shortfall
- **WHEN** the requested last working day is earlier than the notice period ends
- **THEN** the shortfall days and estimated pro-rata deduction are shown with a note that HR must accept the earlier date

#### Scenario: Notice rule not configured
- **WHEN** no notice rule exists for the employee's job type
- **THEN** the form shows that HR will confirm the notice period and does not compute a shortfall

### Requirement: Holiday and off-day last working day
When the requested last working day is a weekend or a holiday, the system SHALL tell the employee they must attend the previous working day and show that date.

#### Scenario: Weekend last day
- **WHEN** the requested last working day is a weekend or listed holiday
- **THEN** a notice names the previous working day as the day they must attend

### Requirement: Reason and signed letter
The Exit step SHALL require a reason and a signed resignation letter attachment, and SHALL record the resignation date and requested last working day. A letter that is missing or of an unsupported type or size SHALL block continuing with an explanatory message.

#### Scenario: Missing letter
- **WHEN** the employee continues from Exit without a letter
- **THEN** the step shows an error and does not advance

### Requirement: Review and sign
The Review step SHALL summarise the You and Exit sections with edit links and require typing the full name and a consent confirmation before submission.

#### Scenario: Name mismatch
- **WHEN** the typed name differs from the employee's full name
- **THEN** submission is blocked with an error

### Requirement: One active separation case
The system SHALL allow at most one active separation case per employee and SHALL NOT offer to start another while one is active.

#### Scenario: Active case exists
- **WHEN** an employee with an active case opens the self-exit page
- **THEN** the tracker is shown and no new submission is offered

### Requirement: Withdrawal rules
Before HR acceptance the employee SHALL be able to withdraw the resignation. After acceptance the employee SHALL only be able to request withdrawal with a reason, which stays pending until HR decides. Every withdrawal action SHALL be logged.

#### Scenario: Before acceptance
- **WHEN** the request has not been accepted by HR and the employee confirms withdrawal
- **THEN** the request is withdrawn and the case is closed

#### Scenario: After acceptance
- **WHEN** the request has been accepted and the employee asks to withdraw
- **THEN** a withdrawal request is recorded as pending HR approval and the case stays active

### Requirement: Draft and local storage migration
The form SHALL save progress as a draft. Drafts and saved requests from an earlier data version SHALL be migrated or cleared without breaking the page.

#### Scenario: Old saved request
- **WHEN** the page loads data saved in an older format
- **THEN** it is upgraded or discarded and the page renders normally
