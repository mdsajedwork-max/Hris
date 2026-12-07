## Purpose

Defines the employee self-exit resignation flow: a guided, multi-step form with a live summary and payout estimate that collects only what the employee owns and shows approver and finance items read-only.

## ADDED Requirements

### Requirement: Entry from the landing page
Activating "Start Exit Process" SHALL navigate to `/offboarding-management/self-exit-process/apply`.

#### Scenario: Start
- **WHEN** the employee activates the hero CTA
- **THEN** the resignation flow opens at step 1

### Requirement: Guided five-step flow
The flow SHALL present five steps in order (You, Exit, Handover, Payout, Review) with a stepper and a persistent summary panel, show one step's content at a time, validate required fields before continuing, and allow going back without losing entries.

#### Scenario: Blocked advance
- **WHEN** a required field in the current step is empty and the employee presses Continue
- **THEN** the flow stays on the step and shows the missing-field errors

#### Scenario: Back navigation
- **WHEN** the employee returns to an earlier step
- **THEN** previously entered values are preserved

### Requirement: Prefilled employee details
Step 1 SHALL display employee ID, full name, department, position, reporting manager and submission date from the profile as read-only values, with a way to flag them as incorrect.

#### Scenario: Prefilled
- **WHEN** step 1 opens
- **THEN** those fields are populated and not editable

### Requirement: Exit details
Step 2 SHALL collect the last day of work and notice period (days), keeping them consistent (last day equals submission date plus notice, with an explicit override that shows the difference), a required reason from a dropdown, and optional comments.

#### Scenario: Notice drives last day
- **WHEN** the employee changes the notice period
- **THEN** the last day and the notice timeline update immediately

### Requirement: Category-specific handover
Step 3 SHALL show only the block for the employee's category, derived from the profile: factory (shift information, equipment/tools list, safety certificates), office (current projects, handover details, system access list), or management (team members, successor, key client/vendor relationships, budget/authority details). List-type fields SHALL use ListInput.

#### Scenario: Category block
- **WHEN** the employee is in the office category
- **THEN** only the office-staff block is shown

### Requirement: Read-only approver and finance items
Approvals (supervisor, department head, senior manager), legal review required, final salary confirmation, gratuity/benefits status, outstanding amounts and tax confirmation SHALL be shown read-only with plain-text status and a small status mark (pending, estimate or confirmed), and MUST NOT be editable by the employee nor shown as pill chips.

#### Scenario: Read-only
- **WHEN** an approver item is displayed
- **THEN** it has no input and shows a status such as "Pending your supervisor"

### Requirement: Interactive payout estimate
Step 4 SHALL show an estimated final settlement as a stacked bar of earnings (salary to last day, unpaid leave encashment, gratuity/benefits, reimbursements) and deductions (outstanding dues, tax) with the net amount, recalculated when the last day or reimbursement claims change, an expected payment date, a per-department dues list, and a tax document confirmation. The employee SHALL be able to add and remove reimbursement claims (description and amount). The estimate SHALL be labelled as an estimate confirmed by Finance.

#### Scenario: Live recalculation
- **WHEN** the employee adds a reimbursement claim of 2,000
- **THEN** the reimbursements amount, the bar and the net estimate increase accordingly

### Requirement: Review and consent
Step 5 SHALL summarise all entries with an edit link per section and require the employee to type their full name matching their profile name and tick a consent checkbox before Submit is enabled.

#### Scenario: Submit gating
- **WHEN** the typed name does not match or consent is unchecked
- **THEN** Submit is disabled

### Requirement: Draft and confirmation
The flow SHALL autosave a draft so reopening restores entries, and on submit SHALL show a confirmation with a reference number, the submitted last day, and the next steps.

#### Scenario: Restore
- **WHEN** the employee leaves mid-way and returns
- **THEN** the entered values and last step are restored
