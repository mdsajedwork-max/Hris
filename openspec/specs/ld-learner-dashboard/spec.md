# ld-learner-dashboard Specification

## Purpose
Gives each learner a home page with a summary of their learning: figures, the course to continue, what needs doing next, recent activity and progress charts.

## Requirements

### Requirement: Learner figures
The learner dashboard SHALL show these figures for the acting person:
- assigned, ongoing and completed course counts;
- certificates earned;
- overall progress %;
- assessments passed and failed;
- pending activities;
- total e-learning and live-training hours.

All of them SHALL count only that person's enrollments in live trainings.

#### Scenario: Figures reflect real progress
- **WHEN** the learner completes a course in the player and returns to the dashboard
- **THEN** the completed count goes up by one and the ongoing count goes down by one

#### Scenario: No enrollments
- **WHEN** the acting person has no enrollments
- **THEN** the dashboard shows an empty state with a link to Browse courses

### Requirement: Continue Learning
The dashboard SHALL show a Continue Learning card for the most recently accessed in-progress course. The card SHALL show:
- the course title;
- the next lesson;
- the progress bar;
- the complete-by date (the personal end date when one was approved).

Resume SHALL open the player at that lesson and position. When nothing is in progress, the card SHALL offer the earliest-due not-started course instead.

#### Scenario: Resume
- **WHEN** the learner left lesson 3 at 2:10 and clicks Resume
- **THEN** the player opens lesson 3 at 2:10

### Requirement: Action Center
The dashboard SHALL list the learner's outstanding actions, ordered by due date:
- resume a course;
- a lesson or module quiz left to do;
- a final test unlocked but not taken;
- feedback due;
- a course overdue;
- an RSVP or request awaiting the learner.

Each action SHALL link to where it is done.

#### Scenario: Final test unlocked
- **WHEN** every lesson and module quiz of a course is done and its final test is not taken
- **THEN** the Action Center shows "Take the final test" for that course, linking to the test

### Requirement: Timeline and charts
The dashboard SHALL show:
- a chronological timeline of the learner's activity (course started, lesson completed, test passed or failed, course completed, certificate issued);
- a progress-by-course bar chart;
- an assessment-status chart (passed, failed, not taken).

#### Scenario: Certificate in timeline
- **WHEN** a certificate is issued for the learner
- **THEN** the timeline shows "Certificate issued" with the course and date at the top
