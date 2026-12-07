# appraisal-hr-admin Specification

## Purpose
TBD - created by archiving change appraisal-admin. Update Purpose after archive.

## Requirements

### Requirement: Access

Appraisal Admin SHALL be available only to users with the HR role; others SHALL see a no-access message.

#### Scenario: Non-HR user
- **WHEN** a user without the HR role opens `/appraisal/admin`
- **THEN** a no-access message is shown and no admin controls are rendered

### Requirement: Progress dashboard

The dashboard SHALL show, for the current cycle: percentage of employees with confirmed topics, self-ratings submitted, supervisor ratings submitted, and the number of open concerns. It SHALL list pending items grouped by supervisor with a Send reminder action, and a grade distribution of calculated results.

#### Scenario: Progress counts
- **WHEN** 2 of 4 employees have submitted self-ratings
- **THEN** the self-rating KPI shows 50% (2 of 4)

#### Scenario: Send reminder
- **WHEN** HR clicks Send reminder for a supervisor
- **THEN** a confirmation that the reminder was sent is shown (mock, no message is delivered)

### Requirement: Topic change request queue

HR SHALL see all pending topic change requests with employee, topic, reason and suggested wording, and SHALL be able to Approve (topic updated to the suggestion when given), Edit & Approve (HR edits title/description), or Reject with a mandatory note. The employee SHALL see the updated topic and request status; when no pending requests remain for the employee, their topics are confirmed.

#### Scenario: Reject without note
- **WHEN** HR rejects a request with an empty note
- **THEN** the action is blocked and the note is flagged as required

#### Scenario: Edit & approve
- **WHEN** HR edits the topic title and approves
- **THEN** the employee's topic shows the new title and the request shows "Change approved"

### Requirement: Corp scores

HR SHALL enter a Corp score per employee as a whole percentage 0-100. Invalid values SHALL be rejected inline. Corp scores SHALL be editable until results are published.

#### Scenario: Invalid value
- **WHEN** HR enters 120
- **THEN** the value is rejected with an inline error and not saved

### Requirement: Calculation preview

HR SHALL see a table of all employees with Self, Supervisor and Corp averages (percent), final score (points) and grade, and a distribution by grade. Scores SHALL NOT be directly editable by HR.

#### Scenario: Preview
- **WHEN** the cycle is in Calculation
- **THEN** each employee's final points and grade are shown and no score field is editable

### Requirement: Stage control

HR SHALL be able to advance the cycle to the next stage through a labeled action (e.g. "Publish results" from Calculation) after confirmation. Advancing past Topic Review SHALL auto-confirm unanswered topic reviews.

#### Scenario: Publish
- **WHEN** HR confirms "Publish results" during Calculation
- **THEN** the cycle moves to Result Published and employees see their results

### Requirement: Read-only cycle settings

HR SHALL see the cycle's stage dates, score weights, grade scale and comment rule, read-only.

#### Scenario: Settings view
- **WHEN** HR opens cycle settings
- **THEN** weights 20 / 50 / 30 and the grade scale are listed without edit controls
