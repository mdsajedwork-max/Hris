## Purpose

Closes the TNA loop after enrolment (doc §3 S5, §6 T9–T14): MDP lines follow the batch training to Completed or No-show, no-shows are re-batched once, live training can be assessed and rated, supervisors review effectiveness, in-app reminders cover sessions, feedback and reviews, and HR sees TNA demand against what was delivered, with man-hours and cost.

## ADDED Requirements

### Requirement: Line outcomes
An Enrolled line SHALL become **Completed** when its person's progress in the batch's training is Completed, dated at that completion. Once the training's end date is before today, an Enrolled line whose person has not completed SHALL become **No-show**. A No-show line whose person completes later (for example after an attendance correction) SHALL become Completed. Each change SHALL be logged on the MDP. A completed training SHALL appear in the person's training history with its title, In-house or External, competency and done date, and the next cycle's MDP form SHALL show it there and refuse the same course.

#### Scenario: Completed
- **WHEN** an Enrolled employee is marked Present at every session of the batch's training
- **THEN** their line shows Completed in My MDP, and the next cycle's MDP form lists the training under Training history

#### Scenario: No-show
- **WHEN** the batch's training ended yesterday and an Enrolled employee attended one of its two sessions
- **THEN** their line shows No-show

### Requirement: No-show re-batch once
A No-show line SHALL show on the supervisor's Team MDPs as a no-show. On the Plan tab HR SHALL be able to **re-batch** a No-show line that has not been re-batched before: it SHALL become HR Approved again, marked "Re-batched", and SHALL be placed like any approved line. A re-batched line that ends as No-show again SHALL stay No-show, with no further re-batch.

#### Scenario: Re-batch
- **WHEN** HR re-batches a No-show line
- **THEN** it is HR Approved, marked Re-batched, counted in the course's "to place", and taken by the next batch that matches

#### Scenario: Second no-show
- **WHEN** a re-batched line becomes No-show again
- **THEN** Re-batch is not offered for it

### Requirement: Assessed live training
The training create flow SHALL let HR mark a live training **Assessed**. For an assessed training the Participants page SHALL show an assessment column where HR marks each participant **Pass**, **Fail** or blank. The participant's own training page SHALL show the result once marked.

#### Scenario: Mark a result
- **WHEN** HR marks a participant Pass on an assessed training
- **THEN** the Participants page and the participant's training page show Pass

### Requirement: Live-training feedback
A participant who completed a live training and has not given feedback SHALL be asked, on My Courses and in the Learn dashboard's reminders, to rate it 1–5 with an optional comment. Once given, the request SHALL disappear and the rating SHALL count in the training's average rating.

#### Scenario: Give feedback
- **WHEN** an employee completes a live training and opens My Courses
- **THEN** they are asked for feedback, and after rating it 4 the request is gone

### Requirement: Effectiveness review
From 30 days after a TNA line became Completed, the supervisor recorded on the MDP SHALL see it as a review due on Team MDPs, and SHALL review it with: applied on the job (Yes, Partly or No), a rating 1–5, and an optional comment. The review SHALL be saved on the line with who reviewed it and when, logged, and shown to HR on the MDP and in the delivery report. A review SHALL be given once and SHALL NOT be due before 30 days.

#### Scenario: Review due
- **WHEN** an employee's line was Completed 31 days ago
- **THEN** their supervisor sees a review due for it on Team MDPs

#### Scenario: Give a review
- **WHEN** the supervisor reviews it as applied Partly, rating 3
- **THEN** the line shows the review, and it is no longer due

### Requirement: Delivery reminders
The app SHALL show in-app reminders (no email):
- to the employee and their supervisor, "Session tomorrow" on the day before any session of a training an Enrolled line is in;
- to the employee, feedback due (see Live-training feedback);
- to the supervisor, reviews due and team no-shows.

#### Scenario: Session tomorrow
- **WHEN** an Enrolled employee's batch training has a session tomorrow
- **THEN** the employee's Learn dashboard and their supervisor's Team MDPs show "Session tomorrow" for it

### Requirement: Delivery report
A Closed cycle SHALL have a **Delivery** tab, after Plan, for the L&D Admin. For each course with approved demand it SHALL show:
- approved (lines HR Approved, Scheduled, Enrolled, Completed or No-show), enrolled (Enrolled, Completed or No-show), completed, no-show and deferred;
- delivered % (completed out of approved);
- man-hours of its batch trainings;
- planned cost (people placed or enrolled × the batch's cost per head), actual cost (people enrolled × the batch's cost per head) and cost per completed person;
- average feedback rating and average effectiveness rating.

It SHALL have a totals row and SHALL export as CSV with one row per course and the same columns.

#### Scenario: Delivered
- **WHEN** a course has 20 approved lines, 15 enrolled in a batch costing 2,000 per head, and 12 completed
- **THEN** it shows 60% delivered, actual cost 30,000 and 2,500 per completed person

#### Scenario: Export
- **WHEN** HR exports the delivery report
- **THEN** the CSV has one row per course with the columns shown, and a totals row
