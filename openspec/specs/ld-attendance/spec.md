# ld-attendance Specification

## Purpose
Records who attended each live-training session (FDD-02 FR-6.3) and turns that into real progress, completion and training hours (FR-6.4), feeding the Overview and Certificates.

## Requirements

### Requirement: Participants page
The "Participants" sub-menu SHALL open `/learning-development/participants` in the L&D desk layout:
- hero figures: live trainings, sessions held (dated today or earlier), attendance rate (Present or Late out of marked cells), man-hours from attendance, and sessions in the next 7 days;
- a "Needs attention" panel listing held sessions with no attendance marked, and participants absent from 2 or more sessions;
- chips for Attendance and Hours report.

#### Scenario: Menu opens the page
- **WHEN** the user clicks Learning & Development → Participants
- **THEN** the Participants page opens, not the placeholder

### Requirement: Attendance grid
The Attendance tab SHALL list published or archived live trainings with their sessions held and how many of them have attendance marked. Opening one (`?training=<id>`) SHALL show a grid with one row per participant and one column per session (date, time and venue). Each cell of a held session SHALL cycle through Present, Late, Absent and not marked. Each held session SHALL offer "All present", which marks every unmarked participant Present. Sessions after today SHALL be shown but not markable. Each row SHALL show the person's sessions attended out of the total.

#### Scenario: Mark a cell
- **WHEN** the user clicks an unmarked cell of a held session three times
- **THEN** it reads Present, then Late, then Absent

#### Scenario: Future session
- **WHEN** a session is dated after today
- **THEN** its cells cannot be changed and the column reads "Upcoming"

### Requirement: Bulk upload
The user SHALL be able to upload a CSV with the columns employee ID, session number and status (present, late or absent). Valid rows SHALL be applied. Rows with an unknown participant, a session number out of range, a future session or an unknown status SHALL be listed and not applied. A template CSV with the training's participants and held sessions SHALL be downloadable.

#### Scenario: Mixed upload
- **WHEN** a CSV has 10 valid rows and 2 rows for people not in the training
- **THEN** 10 cells are updated and the 2 rows are reported as "Not a participant"

### Requirement: Attendance drives progress
For a live training with any attendance marked, each participant's progress SHALL come from attendance:
- **attended** is the number of sessions marked Present or Late;
- **progress** is attended out of the session count;
- **status** is Not started with nothing attended, In progress with some, and Completed when every session is attended, dated at the last session.

"Simulate a week" SHALL NOT change those participants' progress. Changes SHALL show on the Overview (man-hours and completion), and completions on certified trainings SHALL create certificates.

#### Scenario: Completing by attendance
- **WHEN** a participant of a certified 2-session training is marked Present at both sessions
- **THEN** their progress is 100%, their status is Completed, and a certificate appears (issued or pending, per the training's issue mode)

#### Scenario: Correction
- **WHEN** a Present cell is changed to Absent
- **THEN** the participant's attended count and progress drop accordingly; an existing certificate is not removed

### Requirement: Hours report
The Hours report SHALL show:
- **by month:** sessions held, unique attendees, and man-hours split into internal and external trainers;
- **by person:** sessions attended and hours, filterable by department and designation.

Each table SHALL export to CSV with exactly the rows shown.

#### Scenario: Internal vs external
- **WHEN** a session led by an outside trainer has 10 attendees and lasts 3 hours
- **THEN** that month's external man-hours rise by 30
