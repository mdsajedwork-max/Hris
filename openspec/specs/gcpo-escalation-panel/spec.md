# gcpo-escalation-panel Specification

## Purpose
Gives GCPO, the escalation recipient, a live view of overdue exit tasks by department (FR-NTF-03).

## Requirements

### Requirement: Overdue by department
When acting as GCPO the Approval Desk SHALL show a panel of overdue tasks grouped by department or owner, each with the case, the task, the days late in working days and the escalation level reached, ordered by delay.

#### Scenario: Grouped
- **WHEN** IT has two overdue clearances and Accounts one
- **THEN** the panel shows IT with 2 and Accounts with 1, each listing its cases

### Requirement: Escalation wording
Each overdue item SHALL state the task, the delay in days, the impact on the employee's payment and the date action is required, matching the notice the employee sees.

#### Scenario: Wording
- **WHEN** an item is three days late
- **THEN** it shows the delay, the payment impact and the escalation level

### Requirement: Links
Each item SHALL link to the case so GCPO can read it. GCPO SHALL be able to add a comment to the case from the panel for the owning department to see.

#### Scenario: Open
- **WHEN** GCPO clicks an overdue item
- **THEN** the case opens in the desk

### Requirement: Empty state
With nothing overdue the panel SHALL say so.

#### Scenario: All on time
- **WHEN** no task is overdue
- **THEN** the panel shows an on-track message
