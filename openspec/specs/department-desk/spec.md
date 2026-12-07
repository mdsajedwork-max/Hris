# department-desk Specification

## Purpose
Defines the Department Desk: the screen where IT and Accounts see their waiting cases and work them, following the acting role.

## Requirements

### Requirement: Department follows the role
The Department Desk SHALL show the IT view when the acting role is IT and the Accounts view when it is Accounts, and SHALL explain which roles can use it otherwise.

#### Scenario: Accounts
- **WHEN** the acting role is Accounts
- **THEN** the page shows the Accounts queue with a Clearances tab and a Payments tab

#### Scenario: IT
- **WHEN** the acting role is IT
- **THEN** the page shows only the Clearances tab

### Requirement: Queue
The amber panel and sidebar badge SHALL list the department's open clearances (with SLA due dates and overdue marks) and, for Accounts, cases waiting for payment, each linking to the case.

#### Scenario: Badge
- **WHEN** two IT clearances are open
- **THEN** the badge shows 2 and the panel lists both with due dates

### Requirement: Case board and view
Cases SHALL appear as cards filtered by the month slider, overdue first. Opening a case SHALL show the employee's profile card, the case header, the department panel for that case (one at a time) and the activity log.

#### Scenario: Open case
- **WHEN** a card is opened
- **THEN** the department panel for that case is shown with the employee card above it

### Requirement: Case access
A department SHALL only see cases that have reached the exit tasks stage and where their clearance exists; other cases SHALL be refused with an explanation.

#### Scenario: Not yet accepted
- **WHEN** a case has not been accepted by HR
- **THEN** it is not listed for IT or Accounts

### Requirement: Design consistency
The desk SHALL use the offboarding design language through the shared desk frame.

#### Scenario: Dark theme
- **WHEN** the dark theme is active
- **THEN** the desk stays legible
