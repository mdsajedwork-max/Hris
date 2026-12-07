# ld-trainer-desk Specification

## Purpose
Gives a trainer their own panel: the trainings they teach, the course content they build limited to those courses, and analytics on how their learners are doing across all of their courses.

## Requirements

### Requirement: My Teaching
My Teaching SHALL list the trainings whose internal trainer is the acting person, with:
- status;
- Running, Upcoming or Ended timing;
- enrolled count, completion %, average final score and average rating.

Each training SHALL have actions to open its content in the Course Builder and its analytics. When the trainer has no trainings, an empty state SHALL say so.

#### Scenario: Only own trainings
- **WHEN** the acting trainer teaches 3 of 12 trainings
- **THEN** My Teaching lists exactly those 3

### Requirement: Scoped Course Builder
When acting as Trainer:
- the Course Builder list SHALL show only the trainer's own e-learning courses;
- opening another trainer's course by address SHALL show "Course not found";
- a training created by the trainer SHALL have them as its trainer, and they cannot change it;
- publishing and archiving SHALL stay with the L&D Admin.

#### Scenario: Other trainer's course
- **WHEN** a trainer opens `course-management?course=<id>` for a course they do not teach
- **THEN** "Course not found" is shown

### Requirement: Teaching Analytics
Teaching Analytics SHALL show, across the acting trainer's trainings only:
- headline figures: learners, completion %, pass rate, average score, average rating, hours delivered;
- progress and assessment charts per course;
- a per-course drill-down with the same detail as the admin course analytics.

#### Scenario: Analytics scope
- **WHEN** the trainer opens Teaching Analytics
- **THEN** every figure counts only learners of that trainer's trainings
