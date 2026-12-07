# exit-desk Specification

## Purpose
Defines the HR Exit Desk home: the summary, the action queue, the stage board and starting HR-initiated cases.

## Requirements

### Requirement: Exit Desk entry
The Exit Desk SHALL be a sub-menu under Off boarding Management visible to HR, with a badge counting items awaiting HR action.

#### Scenario: Badge
- **WHEN** four items await HR
- **THEN** the Exit Desk item shows a badge of 4

### Requirement: Summary header
The Exit Desk SHALL open with a header showing open cases, due today, overdue and recoverable counts.

#### Scenario: Counts
- **WHEN** two cases are overdue
- **THEN** the overdue figure reads 2

### Requirement: Needs HR panel
An amber panel SHALL list HR action items grouped by kind (to accept, interviews to run, clearances ready for check, Top Sheets to prepare, returned files, withdrawal requests, correction requests) with due dates and links, and an empty state.

#### Scenario: Group
- **WHEN** three resignations await acceptance
- **THEN** the panel shows "To accept 3" and links to the Accept tab

### Requirement: Stage board
Cases SHALL be shown as cards in tabs Inbox, Accept, Exit tasks, Top Sheet, Returned and Close, each card with employee, exit type, route, stage, last working day and an SLA mark, overdue first, with search and filters by route and exit type.

#### Scenario: Tab filter
- **WHEN** HR opens the Top Sheet tab
- **THEN** only cases in Settlement are listed

### Requirement: Start a case
HR SHALL be able to start a case for death, dismissal, discharge, termination or retirement by choosing the employee and exit type and filling the fields that type needs (death: date of death, reporter, nominee; dismissal, discharge, termination: order reference; retirement: date of birth basis). Employee steps 1 to 3 SHALL be skipped for HR-initiated types and employee signature and exit interview SHALL be waived for death. Only one active case per employee is allowed.

#### Scenario: Active case exists
- **WHEN** HR picks an employee who already has an active case
- **THEN** creation is refused with the existing case linked

#### Scenario: Death
- **WHEN** HR starts a death case
- **THEN** the case starts at clearance with nominee details required and the employee signature and exit interview marked waived

### Requirement: Design consistency
The Exit Desk SHALL use the offboarding design language: hero card, amber panel, merged-border grids, status marks, theme tokens and reduced-motion support.

#### Scenario: Dark theme
- **WHEN** the dark theme is active
- **THEN** the screens remain legible
