# accounts-payment Specification

## Purpose
Defines how Accounts records the final payment after GCPO's instruction.

## Requirements

### Requirement: Payments tab
Accounts SHALL see a Payments tab listing cases whose approval chain has reached payment, with net payable, payment type and masked bank details for Online payments.

#### Scenario: Ready to pay
- **WHEN** GCPO has given the instruction
- **THEN** the case appears in Payments with its net amount and payment type

### Requirement: Record the payment
Accounts SHALL record the cheque number or transaction ID, the payment date and the amount, defaulting to the net payable. A missing reference SHALL block recording. Recording SHALL notify the employee, mark the payment step done and leave the case for HR to close.

#### Scenario: Missing reference
- **WHEN** Accounts records a payment with no reference
- **THEN** the action is blocked with an error

#### Scenario: Recorded
- **WHEN** Accounts records a payment
- **THEN** the employee sees the reference, date and amount and the activity log names Accounts

### Requirement: Online needs complete bank details
For Online payments the desk SHALL show bank name, branch and masked account number, and SHALL block recording when bank details are incomplete, telling Accounts to ask HR.

#### Scenario: Incomplete
- **WHEN** the employee's bank details are incomplete
- **THEN** recording an Online payment is blocked

### Requirement: Recoverable cases
For a negative net the desk SHALL show the case as Recoverable, with no payment to record, and let Accounts raise the recovery.

#### Scenario: Negative net
- **WHEN** the net payable is below zero
- **THEN** the Payments tab shows the amount owed and a raise-recovery action instead of a payment form
