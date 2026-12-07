# department-clearances Specification

## Purpose
Defines how IT and Accounts release their clearances, what each must state, and how the amounts reach the settlement.

## Requirements

### Requirement: IT clearance
IT SHALL release the IT clearance as Cleared, Cleared with dues or Rejected, with a comment required unless Cleared. IT SHALL confirm that email and login are disabled and that other system access is revoked, and SHALL record any gadget damage value. Cleared SHALL require both confirmations.

#### Scenario: Cleared without revoking
- **WHEN** IT chooses Cleared without confirming access is revoked
- **THEN** the release is blocked with an error

#### Scenario: Damage
- **WHEN** IT records a damage value of 3000
- **THEN** the clearance shows dues of 3000 under asset damage and the settlement deductions include it

### Requirement: Accounts clearance lines
Accounts SHALL state each due head, Salary, Advance, Loan, TA/DA and Others, as lines with an amount, a direction (payable to the employee or due from the employee) and a comment, and SHALL release the clearance as Cleared, Cleared with dues or Rejected. Cleared with dues SHALL require at least one line.

#### Scenario: Advance due
- **WHEN** Accounts states an Advance due of 5000
- **THEN** the settlement estimate shows an Advance deduction of 5000

#### Scenario: TA/DA payable
- **WHEN** Accounts states TA/DA payable of 2000
- **THEN** the settlement estimate shows TA/DA of 2000 under payable

### Requirement: Flow into the estimate
Stated lines SHALL map to FRD heads in the estimate: Advance and Loan and Others dues to deductions, TA/DA and Salary payables to their payable heads. The estimate SHALL recompute and the employee SHALL see the lines on their clearance cell.

#### Scenario: Employee view
- **WHEN** Accounts releases with lines
- **THEN** the employee's clearance board shows the amount and comment

### Requirement: SLAs and escalation
IT SHALL be due 1 working day and Accounts 4 working days from the last working day. An overdue clearance SHALL show as overdue on the desk and raise the escalation notice for the employee.

#### Scenario: Overdue
- **WHEN** the IT clearance is two days late
- **THEN** the desk marks it overdue and the employee's notices show the delay
