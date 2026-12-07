# sales-clearance-desk Specification

## Purpose
Defines how RSM/ASM and Sales Admin verify the distributor clearance and release their Sales clearances in the Department Desk (FR-CLR-08).

## Requirements

### Requirement: Roles in the Department Desk
The Department Desk SHALL support the acting roles RSM/ASM and Sales Admin, showing each its own queue and panel, and SHALL list only Sales cases accepted by HR.

#### Scenario: RSM queue
- **WHEN** the acting role is RSM/ASM and a Sales officer has submitted the clearance form
- **THEN** the case appears with its due date

#### Scenario: Corporate case
- **WHEN** a Corporate case is accepted
- **THEN** it does not appear for RSM/ASM or Sales Admin

### Requirement: Distributor letter verification
RSM/ASM SHALL see the submitted clearance form and the distributor letter attachment, and SHALL either verify the letter or reject it with a required reason. A rejection SHALL return an action to the employee to upload again, and appear in their attention list.

#### Scenario: Reject without reason
- **WHEN** RSM/ASM rejects the letter with no reason
- **THEN** the action is blocked with an error

#### Scenario: Rejected letter
- **WHEN** RSM/ASM rejects the letter
- **THEN** the employee's distributor row shows the reason and an upload action

### Requirement: RSM/ASM release
After verifying the letter RSM/ASM SHALL release the RSM/ASM clearance as Cleared, Cleared with dues or Rejected using the shared release control, with a comment required unless Cleared. Cleared SHALL require the letter to be verified.

#### Scenario: Cleared without verifying
- **WHEN** RSM/ASM chooses Cleared before verifying the letter
- **THEN** the release is blocked with an error

### Requirement: Sales Admin release
Sales Admin SHALL verify and release the final Sales clearance with the shared release control, due 3 working days from the last working day, only after RSM/ASM has released theirs.

#### Scenario: Out of order
- **WHEN** RSM/ASM has not released
- **THEN** the Sales Admin clearance is shown as waiting and cannot be released

### Requirement: Employee and HR visibility
Verification and release results SHALL appear on the employee's clearance board and in HR's clearance watch.

#### Scenario: Verified
- **WHEN** RSM/ASM verifies the letter
- **THEN** the Distributor row shows verified for the employee and HR
