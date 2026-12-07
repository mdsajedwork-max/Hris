# ld-learner-courses Specification

## Purpose
Lets a learner see and filter the courses they have, browse and request courses they do not have, and see their upcoming live-training sessions on a calendar.

## Requirements

### Requirement: My Courses
My Courses SHALL list the acting person's enrollments in live trainings as cards. Each card SHALL show:
- banner, title and category;
- Mandatory or Optional;
- a progress bar and status;
- the due date (marked overdue after it passes);
- the estimated duration;
- one action: Start, Resume or View.

The list SHALL support:
- search by title;
- filters: All, Mandatory, Optional, In progress, Completed;
- sorting by due date or last accessed.

#### Scenario: Filter completed
- **WHEN** the learner selects Completed
- **THEN** only courses with status Completed are listed

#### Scenario: Overdue
- **WHEN** a not-completed course's due date has passed
- **THEN** its card shows an Overdue status

#### Scenario: Live training card
- **WHEN** the enrollment is an instructor-led training
- **THEN** the card shows sessions attended out of the total and its next session date, and opens the training details rather than the player

### Requirement: Browse and request enrollment
The Browse tab SHALL list published e-learning courses that the acting person is not enrolled in and that are visible to their organization. Each course SHALL have a "Request to join" action. A request SHALL create an enrollment request that appears in the admin Responses inbox. Approval SHALL enroll the person.

#### Scenario: Request a course
- **WHEN** the learner clicks "Request to join" on a course
- **THEN** the card shows "Requested" and the request appears in Responses

#### Scenario: Approved request
- **WHEN** the admin approves the request in Responses
- **THEN** the course moves to the learner's My Courses as Not started

#### Scenario: No duplicate request
- **WHEN** the learner already has a pending request for a course
- **THEN** the card shows "Requested" and cannot be requested again

### Requirement: Schedule
The Schedule page SHALL show a month calendar of the acting person's instructor-led sessions (date, start time, venue, training). It SHALL be navigable by month and SHALL list the upcoming sessions under the calendar.

#### Scenario: Session on calendar
- **WHEN** the learner is enrolled in a live training with a session on the 14th
- **THEN** the 14th shows the session, and selecting it shows the time and venue
