# self-exit-settlement Specification

## Purpose
Defines the read-only settlement view the employee sees: estimate and Top Sheet figures using FRD heads and calculation rules, versioning, recoverable cases, the approval and payment chain, and closure documents.

## Requirements

### Requirement: Settlement estimate
Before HR publishes the Top Sheet the system SHALL show an estimate of the final settlement labelled as an estimate, built from FRD payable heads (pro-rata salary, TA/DA, Provident Fund, gratuity, mobile, bonus, incentive, WPPF, allowance, other benefits) and deduction heads (advance, loan, canteen, AEFPS, asset damage, notice shortfall, tax, other). Heads with no amount SHALL be omitted.

#### Scenario: Estimate shown
- **WHEN** the employee opens the Settlement area before the Top Sheet is published
- **THEN** each applicable head and the net are shown with an "Estimate" mark

### Requirement: Calculation rules
The estimate SHALL use these rules: basic is a configurable ratio of gross (default 50 percent, rounded); pro-rata salary is gross over days in the month times days payable; TA/DA is rate times quantity; gratuity is basic times service years times a configurable factor; mobile is amount over days in the month times days payable; notice shortfall is gross over days in the month times shortfall days (day basis configurable); net payable is total payable minus total deductions rounded to a whole Taka; length of service counts years, months and days between joining date and last working day inclusive of one day.

#### Scenario: Net rounding
- **WHEN** total payable minus total deductions is not a whole number
- **THEN** net payable is rounded to the nearest whole Taka

#### Scenario: Service length
- **WHEN** the joining date and last working day are known
- **THEN** length of service is shown in years, months and days counting the last day

### Requirement: Configurable eligibility
Provident Fund and gratuity eligibility and factors SHALL come from configuration by job type and service years. Values pending HR or Finance confirmation SHALL be marked so on screen.

#### Scenario: Not eligible
- **WHEN** the configuration marks the job type or service length as not eligible
- **THEN** that head shows as not applicable with the reason

### Requirement: Published Top Sheet version
Once HR publishes the Top Sheet the employee view SHALL show its version, frozen calculation date and reference number, SHALL NOT change with the current date, and SHALL show each later version with the reason for recalculation.

#### Scenario: Recalculated
- **WHEN** HR publishes a new version
- **THEN** the employee sees the new version, its date and its reason, and the earlier version remains listed

### Requirement: Amount in words
The net amount SHALL be shown in figures and in words.

#### Scenario: Words
- **WHEN** a net amount is shown
- **THEN** the same amount appears in words beneath it

### Requirement: Recoverable case
When net payable is negative the system SHALL show the case as Recoverable with the amount owed, explain that Finance raises recovery and that HR and GCPO decide on write-off or follow-up, and SHALL NOT show a payment.

#### Scenario: Negative net
- **WHEN** net payable is below zero
- **THEN** the statement shows "Recoverable" with the amount owed and no payment date

### Requirement: Approval and payment chain
After the Top Sheet the employee SHALL see a read-only chain in FRD order: HR prepared, Billing, IAC review, Head of IAC acknowledgement, Head of HR and Head of F and A or CFO, GCPO instruction, Finance payment, each with state and due date where an SLA exists. An approver return SHALL show as "Held with HR" with the reason, and the clock restarts on resubmission.

#### Scenario: Returned by IAC
- **WHEN** IAC returns the file to HR with a comment
- **THEN** the chain shows Held with HR and the comment, without needing action from the employee

### Requirement: Payment details
The statement SHALL show the payment type (Online or Cheque). For Online it SHALL show bank name, branch and account number masked, with a notice when bank details are incomplete asking the employee to contact HR. After payment it SHALL show the cheque number or transaction ID, date and amount.

#### Scenario: Missing bank details
- **WHEN** Online is selected and bank details are incomplete
- **THEN** a notice asks the employee to contact HR and no account number is shown

#### Scenario: Paid
- **WHEN** Finance records payment
- **THEN** the reference, date and amount are shown and the employee is notified

### Requirement: Closure documents
After payment and closure the employee SHALL be able to download the clearance certificate and release letter and to request an experience certificate. The case SHALL be shown as closed and read-only.

#### Scenario: Closed case
- **WHEN** HR closes the case
- **THEN** documents are offered, the experience certificate request is available, and no edits are possible
