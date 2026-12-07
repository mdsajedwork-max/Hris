# approval-lane-actions Specification

## Purpose
Defines which role signs which step of the approval chain and the actions each signer has: approve, return with a comment, or reject, with a step that needs two signatures (FRD steps 9, 10 and FR-APR-02).

## Requirements

### Requirement: Lane ownership
Each approval step SHALL belong to a lane: IAC review to IAC, acknowledgement to Head of IAC, Head of HR and Head of F and A or CFO acknowledgement to HR (Head of HR) and CFO together, payment instruction to GCPO, payment to Accounts. Only the owning role SHALL act on a step.

#### Scenario: Wrong lane
- **WHEN** GCPO tries to sign the IAC review step
- **THEN** the action is refused

### Requirement: Approve, return, reject
The owner of the current step SHALL be able to approve it, return the file to HR with a required comment, or reject it with a required reason. A return or rejection SHALL put the file on hold with HR, show the reason to HR and the employee as "Held with HR", log an activity entry naming the signer, and restart the SLA when HR resubmits.

#### Scenario: Return without comment
- **WHEN** a signer returns the file with no comment
- **THEN** the action is blocked with an error

#### Scenario: Returned file
- **WHEN** IAC returns a file with a comment
- **THEN** the step shows held with the comment and the case appears in HR's Returned tab

### Requirement: Dual signature step
The Head of HR and CFO acknowledgement SHALL complete only when both have signed, in either order. Each signature SHALL record who and when.

#### Scenario: One of two
- **WHEN** only the CFO has signed
- **THEN** the step stays current and shows one signature outstanding

### Requirement: Configurable sequence
The order of acknowledgement and instruction steps and the lane of each SHALL come from configuration, because the FRD leaves the sequence open (O-4).

#### Scenario: Reorder
- **WHEN** the configuration changes the order
- **THEN** the chain follows the new order without code changes

### Requirement: Rejected file handling
A rejected file SHALL stay with HR until HR publishes a new Top Sheet version, after which the chain restarts from IAC.

#### Scenario: Republish
- **WHEN** HR publishes a new version after a rejection
- **THEN** the chain restarts at the first lane
