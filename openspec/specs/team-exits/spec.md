# team-exits Specification

## Purpose
Defines the Team Exits screens for a Supervisor or Department Head: forwarding resignations to HR, acknowledging handovers, releasing their clearances and reporting a death, per FRD steps 2, 5 and 6a.

## Requirements

### Requirement: Team Exits inbox
Team Exits SHALL open with a header summary and a "Needs your action" panel listing cases waiting on the Supervisor (to forward, handover to acknowledge, clearance to release, rejected clearance answered), each with its due date and a link to the case, and an empty state when none.

#### Scenario: Items waiting
- **WHEN** two resignations await forwarding
- **THEN** both are listed with SLA due dates and the badge shows the count

### Requirement: Team case grid
The screen SHALL show the team's cases as cards with employee, stage, last working day, days left and an SLA mark, filterable by stage, with overdue cases first.

#### Scenario: Overdue first
- **WHEN** a case is past its SLA
- **THEN** it sorts above on-time cases and shows an overdue mark

### Requirement: Forward to HR
For a case at Routing the Supervisor SHALL be able to review the resignation and letter and forward it to HR, with an optional note. Forwarding SHALL record the time, move the case to HR acceptance, and show the SLA (3 WD, 4 WD for Sales). For Sales the first forward goes to Sales Admin.

#### Scenario: Forward
- **WHEN** the Supervisor forwards a Corporate resignation
- **THEN** the case moves to HR acceptance and the activity log records it

#### Scenario: Sales route
- **WHEN** the case is Sales
- **THEN** the action reads "Send to Sales Admin" and the stage detail shows the Unit Director and Sales Head signatures still to come

### Requirement: Handover acknowledgement
Once the employee submits the handover the Supervisor SHALL see it read-only and be able to acknowledge it with an e-signature, recording name and time.

#### Scenario: Acknowledge
- **WHEN** the Supervisor acknowledges a submitted handover
- **THEN** the acknowledgement is recorded and shown to the employee

### Requirement: Supervisor clearance release
The Supervisor SHALL release the Supervisor and Head of Dept clearance as Cleared, Cleared with dues (amount and comment) or Rejected (comment). A comment SHALL be required unless Cleared. A rejection SHALL return an action to the employee.

#### Scenario: Missing comment
- **WHEN** the Supervisor picks Rejected without a comment
- **THEN** the release is blocked with an error

### Requirement: Report a death
The Supervisor SHALL be able to report an employee's death, which opens an HR-initiated case with the report date and reporter, waives employee signature and exit interview, and notifies HR immediately.

#### Scenario: Death reported
- **WHEN** the Supervisor reports a death
- **THEN** an HR case of exit type death exists and HR's attention list shows it

### Requirement: Own team only
The Supervisor SHALL NOT see or act on cases outside their team.

#### Scenario: Direct link
- **WHEN** the Supervisor opens a case link for another team
- **THEN** access is refused with an explanation

### Requirement: Design consistency
Team Exits SHALL use the existing offboarding design language: hero card, amber attention panel, merged-border grids, status marks instead of pills, theme tokens, reduced-motion support.

#### Scenario: Dark theme
- **WHEN** the dark theme is active
- **THEN** the screens remain legible using theme tokens
