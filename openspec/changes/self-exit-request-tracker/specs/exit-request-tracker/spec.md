## Purpose

Defines the employee-facing tracker for a submitted self-exit request: where it is in the approval chain, what is happening, what needs the employee, and how to fix or comment, in the same visual language as the self-exit pages.

## ADDED Requirements

### Requirement: State-driven page
The Self Exit Process page SHALL show the overview/landing when the employee has no request, the tracker when a request is active, and a read-only tracker when it is closed.

#### Scenario: Active request
- **WHEN** the employee opens the page with an active request
- **THEN** the tracker is shown and the "Start Exit Process" action is not offered

#### Scenario: No request
- **WHEN** the employee has no request
- **THEN** the existing overview is shown

### Requirement: Submission lands in the tracker
Submitting the resignation form SHALL create the request and take the employee to the tracker instead of showing a standalone confirmation.

#### Scenario: After submit
- **WHEN** the employee submits the form
- **THEN** the tracker opens showing the request at the Supervisor stage with its reference number

### Requirement: Header summary
The tracker SHALL open with a header card stating the current position in plain words, the reference number, the last working day with days remaining, and one contextual primary action (Update request when a fix is waiting).

#### Scenario: Fix waiting
- **WHEN** a fix request is open
- **THEN** the header offers "Update request" as its primary action

### Requirement: Six-stage track
The tracker SHALL show six ordered stages (Application, Supervisor, HR, Department heads, HR final check, Accounts) as circles on a connecting line, marking each as waiting, current, done or returned, and navigable to read each stage's detail.

#### Scenario: Progress
- **WHEN** a stage completes
- **THEN** the line fills to the next stage and that stage becomes current

#### Scenario: Returned stage
- **WHEN** a reviewer returns the request
- **THEN** that stage is marked "Returned to you" with an amber left rule and its clock stops

### Requirement: Stage detail
Selecting a stage SHALL show its owner, time spent in the stage and target time, and status text.

#### Scenario: Current stage
- **WHEN** the current stage is open
- **THEN** its owner, elapsed time and target are displayed

### Requirement: Department clearances
While the Department heads stage is current or complete, the tracker SHALL show a bordered grid with one cell per department, each with a status mark (waiting, in progress, cleared) and no pill chips; departments run in parallel.

#### Scenario: Partial clearance
- **WHEN** some departments have cleared and others have not
- **THEN** each cell shows its own mark and the stage remains current until all have cleared

### Requirement: Needs your attention panel
A left panel SHALL list items needing the employee (open fix requests and unread comments), each with an action, and show an empty state when there are none.

#### Scenario: Empty
- **WHEN** nothing needs the employee
- **THEN** the panel says nothing needs them right now

### Requirement: Activity timeline
The tracker SHALL show a newest-first timeline of completed steps, comments and fix requests, with a marker on unread entries that clears when viewed.

#### Scenario: New comment
- **WHEN** a comment arrives
- **THEN** it appears at the top of the timeline marked unread

### Requirement: Fix and edit flow
When a reviewer returns the request with flagged sections, the employee SHALL be able to open Update request, which opens the resignation form in edit mode where only flagged steps are editable, the others read-only and the reviewer note pinned; resubmitting SHALL resolve the fix and return the request to the stage that asked.

#### Scenario: Edit scope
- **WHEN** a fix flags only the Handover step
- **THEN** only that step is editable and the reviewer note is shown at its top

#### Scenario: Resubmit
- **WHEN** the employee resubmits
- **THEN** the fix is marked resolved and the requesting stage resumes

### Requirement: Read-only outside a fix
Outside an open fix the request SHALL be read-only; the employee can still comment and withdraw.

#### Scenario: No fix
- **WHEN** no fix is open
- **THEN** no editing entry point is offered

### Requirement: Comments and withdraw
The employee SHALL be able to read and reply to a stage's comment thread and withdraw an active request after confirming.

#### Scenario: Reply
- **WHEN** the employee sends a reply
- **THEN** it appears in the thread and the timeline

### Requirement: Visual consistency
The tracker SHALL reuse the self-exit visual language (header card, tucked section, amber left panel, merged bordered grids, circle-and-line stepper, status marks) and MUST NOT use pill-shaped status chips.

#### Scenario: Dark mode
- **WHEN** the theme is dark
- **THEN** all tracker elements remain legible using theme tokens
