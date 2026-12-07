# ld-courses-and-trainings Specification

## Purpose
Gives learners one place for everything they take: their e-learning courses, their live trainings with past attendance, and optional courses to browse, each on its own tab.

## Requirements

### Requirement: Courses & Trainings menu and tabs
The Learn menu SHALL list **Courses & Trainings** in place of My Courses, at the same address. The page SHALL have three pill tabs: Courses, Trainings and Browse, each with its count. `?tab=trainings` and `?tab=browse` SHALL open those tabs; no tab parameter opens Courses.

#### Scenario: Old link
- **WHEN** a learner opens `/learning-development/learn/courses?tab=browse`
- **THEN** the Browse tab shows

### Requirement: Courses tab
The Courses tab SHALL list only the learner's e-learning courses, both in progress and finished. It SHALL keep the existing search, the filters (All, In progress, Completed, Mandatory, Optional) and the sorting. Live trainings SHALL NOT appear on it.

#### Scenario: No trainings in Courses
- **WHEN** a learner enrolled in a live training opens the Courses tab
- **THEN** that training is not listed there

### Requirement: Trainings tab, upcoming
The Trainings tab SHALL have **Upcoming** and **Past** filters. Upcoming SHALL list live trainings with a session still to come, the soonest first. Each SHALL show the next session's date and time, In person with the venue or Online with Join, and the sessions attended so far.

#### Scenario: Upcoming online session
- **WHEN** a learner has an online session tomorrow
- **THEN** Upcoming lists that training with "Tomorrow", the time, "Online" and Join

### Requirement: Trainings tab, past with attendance
Past SHALL list the learner's live trainings whose sessions are all over, the most recent first. Each SHALL show:
- the last session date;
- each session marked attended (present or late) or missed, from the attendance records, or "not recorded" where no attendance was taken;
- the attended count;
- the certificate when one was issued for it;
- Watch links for recordings the learner can see.

#### Scenario: Attended two of three
- **WHEN** attendance marks the learner present at sessions 1 and 3 and absent at session 2
- **THEN** the past training shows sessions 1 and 3 attended, session 2 missed, and "2 of 3 attended"

#### Scenario: No attendance taken
- **WHEN** no attendance was recorded for a past training
- **THEN** its sessions show "not recorded" and the count reads "Attendance not recorded"

### Requirement: Browse unchanged
The Browse tab SHALL keep today's behaviour (FDD FR-9.5): optional published courses the learner is not in, with Request to join.

#### Scenario: Browse
- **WHEN** a learner opens Browse
- **THEN** optional courses they can ask to join are listed, as before
