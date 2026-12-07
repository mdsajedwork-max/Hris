# delegation-of-authority Specification

## Purpose
Defines the configurable Delegation of Authority matrix: the order and owners of the approval chain, alternates for absent signers, and optional amount thresholds (FR-APR-03, O-4).

## Requirements

### Requirement: Editable chain
The admin SHALL be able to reorder the approval steps (IAC review, Head of IAC, Head of HR and CFO, GCPO), change the roles that sign each, and set whether all listed roles must sign or any one. Payment SHALL remain the last step.

#### Scenario: Reorder
- **WHEN** the admin moves GCPO before the Head of HR and CFO step
- **THEN** new files follow the new order

### Requirement: Alternates
Each role MAY have an alternate. The admin SHALL be able to mark a role absent, and while absent the alternate SHALL be able to sign that role's step. The chain SHALL record "signed as alternate for {role}".

#### Scenario: CFO absent
- **WHEN** the CFO is marked absent with Head of F and A as alternate
- **THEN** the alternate can sign the CFO's step and the chain shows the alternate capacity

#### Scenario: Not absent
- **WHEN** the owner is not absent
- **THEN** the alternate cannot sign

### Requirement: Optional amount threshold
A lane MAY have a minimum net payable above which it is required. The default SHALL be no threshold. A lane whose threshold is not met SHALL be skipped for that file and shown as not required.

#### Scenario: Below threshold
- **WHEN** CFO has a threshold of 500000 and a file's net is 80000
- **THEN** the CFO step is skipped and shown as not required

#### Scenario: Default
- **WHEN** no threshold is set
- **THEN** every lane is required for every file

### Requirement: Applies to new and open files
Changes SHALL apply to files that have not yet reached the changed step; steps already signed SHALL be left unchanged.

#### Scenario: Open file
- **WHEN** the order changes while a file waits at IAC
- **THEN** the file keeps its signed steps and follows the new order after them
