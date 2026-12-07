# approval-desk Specification

## Purpose
Defines the Approval Desk where IAC, Head of IAC, CFO and GCPO review the settlement file and decide, each in their own lane.

## Requirements

### Requirement: Lane follows the role
The Approval Desk SHALL show the queue and actions of the acting role's lane (IAC, Head of IAC, CFO or GCPO) and SHALL explain which roles can use it otherwise. A case SHALL appear only when it is at that lane's step.

#### Scenario: IAC queue
- **WHEN** the acting role is IAC and two files are at the IAC step
- **THEN** the queue and badge show 2 and other lanes' files are not listed

### Requirement: Case view
Opening a case SHALL show the employee card, the case header, the published Top Sheet with its version and calculation date, the approval chain with signatures and held reasons, and one decision box for the lane's step.

#### Scenario: Open
- **WHEN** a card is opened
- **THEN** the Top Sheet, the chain and the decision box are shown

### Requirement: Decisions
The signer SHALL be able to approve (acknowledge, or give the payment instruction for GCPO), return to HR with a required comment, or reject with a required reason. Approving SHALL move the file to the next lane, and after GCPO to Accounts for payment.

#### Scenario: Approve
- **WHEN** IAC approves
- **THEN** the file moves to Head of IAC and the activity log records IAC

#### Scenario: Reject without reason
- **WHEN** a signer rejects without a reason
- **THEN** the action is blocked with an error

### Requirement: Shared Head of HR and CFO step
CFO's signature SHALL be recorded in this desk and Head of HR's in Exit Desk, and the step SHALL complete when both are present, in either order. The case view SHALL show which signature is outstanding.

#### Scenario: CFO first
- **WHEN** the CFO signs before the Head of HR
- **THEN** the step shows "Waiting for Head of HR"

### Requirement: SLA display
The IAC step SHALL show its 3 working day due date and overdue mark. The Head of HR, CFO and GCPO steps SHALL show "per Delegation of Authority" instead of a date.

#### Scenario: GCPO step
- **WHEN** a file is at GCPO
- **THEN** the card and case show "per Delegation of Authority"

### Requirement: Month filter and design
The desk SHALL offer the month slider and use the offboarding design language through the shared frame.

#### Scenario: Past month
- **WHEN** the slider moves to a past month
- **THEN** the board lists the files of that month
