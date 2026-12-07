## Purpose

Shows a learner when their live sessions are and when their courses are due, in a calendar on the Learn dashboard, instead of a separate Schedule page.

## ADDED Requirements

### Requirement: Calendar on the dashboard
The Learn dashboard SHALL show a month calendar in a right-hand column beside Up next, Your trainings and Learning timeline, staying in view while the page scrolls; on narrow screens it SHALL appear below Up next. Today SHALL be highlighted and selected at first, and arrows SHALL move between months. The Learn menu SHALL NOT list Schedule.

#### Scenario: Dashboard
- **WHEN** a learner opens the Learn dashboard on a wide screen
- **THEN** the calendar shows on the right with the current month and today selected

### Requirement: Trainings and Courses tabs
The calendar SHALL have two tabs. **Trainings** (default) SHALL mark days with the learner's live sessions; picking a day SHALL list its sessions with title, session number, time, place, and Join for online ones. **Courses** SHALL mark days when one of the learner's unfinished courses is due, overdue ones in red; picking a day SHALL list those courses with Open.

#### Scenario: Pick a session day
- **WHEN** the learner picks a marked day on the Trainings tab
- **THEN** that day's sessions list below the calendar with time and place, and Join for online sessions

#### Scenario: Course due
- **WHEN** the learner switches to Courses and picks a marked day
- **THEN** the courses due that day list with Open

### Requirement: Old Schedule address
Opening `/learning-development/learn/schedule` SHALL redirect to the Learn dashboard.

#### Scenario: Old link
- **WHEN** a learner opens the old Schedule address
- **THEN** the Learn dashboard opens
