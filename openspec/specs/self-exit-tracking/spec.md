# self-exit-tracking Specification

## Purpose
Defines how the employee follows a submitted request: the seven-stage model mapped to FRD steps, SLA due dates, reminders and escalation notices, activity, fix and comment flows, and the state-driven page.

## Requirements

### Requirement: Seven stages and closed state
The tracker SHALL show seven stages in order: Application, Routing, HR acceptance, Exit tasks, Settlement, Approval, Payment, followed by a Closed state. Each stage SHALL map to FRD steps (1; 2; 3; 4 to 7 in parallel; 8; 9 and 10; 11 and 12) and show state waiting, current, done or returned.

#### Scenario: Progress through exit tasks
- **WHEN** HR accepts the resignation
- **THEN** the Exit tasks stage becomes current and the earlier stages are done

#### Scenario: Sales routing
- **WHEN** the route is Sales
- **THEN** Routing shows supervisor, Sales Admin (Unit Director and Sales Head signatures), then HR

### Requirement: Landing journey
The overview journey SHALL describe the same stages and owners as the tracker in the same order.

#### Scenario: Consistent copy
- **WHEN** the overview is shown
- **THEN** its steps match the tracker stage names

### Requirement: SLA due dates
The system SHALL compute each stage and task due date in working days using the weekend and holiday calendar: Routing 3 WD (Sales 4) from submission; HR acceptance 2 WD; employee handover in the last 3 WD before the last working day; Admin 2, AEFPS 1, IT 1, Sales Admin 3 and Finance dues 4 WD from the last working day; HR Top Sheet 5 WD; IAC review 3 WD; payment 3 WD. Stages with no SLA SHALL show none.

#### Scenario: Due date skips holidays
- **WHEN** a due date falls across a weekend or listed holiday
- **THEN** the count excludes those days

#### Scenario: No SLA
- **WHEN** the Head HR, CFO and GCPO approval step is current
- **THEN** it shows "per Delegation of Authority" instead of a date

### Requirement: Reminders and escalation notices
The tracker SHALL show notices to the employee: a reminder one day before an employee-owned due date, and on a breach of any task a notice naming the task, delay in days, impact on their payment, and who it has been escalated to (Department Head, then Head of HR, then GCPO).

#### Scenario: Reminder
- **WHEN** an employee-owned task is due tomorrow
- **THEN** a reminder notice is listed

#### Scenario: Breach
- **WHEN** a department task is overdue
- **THEN** a notice states the delay and the escalation level, and the item shows as overdue on the board

### Requirement: Needs your attention
The attention panel SHALL list open fix requests, rejected clearances, unread comments, due or overdue employee tasks, pending withdrawal state and the correction flag, each with an action, and show an empty state otherwise.

#### Scenario: Several items
- **WHEN** a clearance is rejected and a handover is due
- **THEN** both items appear with actions

### Requirement: Fix and comment flow
A reviewer may return the request with a note and flagged form steps; the employee SHALL be able to edit only the flagged steps and resubmit, returning it to the stage that asked. The employee SHALL be able to reply to comments per stage.

#### Scenario: Flagged step
- **WHEN** the employee opens Update request
- **THEN** only flagged steps are editable and the note is pinned

### Requirement: Activity log
The activity list SHALL record every stage change, clearance result, settlement step, comment, fix and employee action with actor and time, grouped by day with unread markers.

#### Scenario: New event
- **WHEN** a stage completes
- **THEN** a timestamped entry appears at the top

### Requirement: State-driven page
The self-exit page SHALL show the overview when there is no request, the tracker when active, and a read-only tracker when closed or withdrawn.

#### Scenario: Closed
- **WHEN** the case is closed
- **THEN** the tracker is read-only and offers closure documents

### Requirement: Design consistency
New tracker areas SHALL use the existing offboarding visual language: hero card with dot-matrix, amber attention panel, merged-border grids, status marks instead of pills, design tokens, light and dark themes, and respect reduced motion.

#### Scenario: Dark theme
- **WHEN** the dark theme is active
- **THEN** new panels use theme tokens and remain legible

### Requirement: Mock progression
Until a backend exists, a dev-only simulator SHALL drive stage progression, clearances, rejections, dues, returns, holds, notices, publish and payment for the employee view.

#### Scenario: Simulator in production build
- **WHEN** the app is built for production
- **THEN** the simulator is not rendered
