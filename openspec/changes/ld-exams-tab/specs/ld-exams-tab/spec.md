## Purpose

Puts a learner's pre-tests and final tests in Courses & Trainings as an Exams tab, filtered by state, instead of a separate menu item.

## ADDED Requirements

### Requirement: Exams tab
Courses & Trainings SHALL have the tabs Courses, Trainings, Exams and Explore, in that order, each with its count. The Exams tab (`?tab=exams`) SHALL list the learner's pre-tests and final tests as cards, with a search by course and a filter strip: Available (default), Locked (not open yet), Completed. The Learn menu SHALL NOT list Exams.

#### Scenario: Open the Exams tab
- **WHEN** a learner opens Courses & Trainings and picks Exams
- **THEN** the tests they can take now show, with Available selected

#### Scenario: Locked filter
- **WHEN** the learner picks Locked
- **THEN** tests whose course lessons are not finished show

### Requirement: Old Exams address
Opening `/learning-development/learn/exams` SHALL redirect to the Exams tab; `?tab=assigned` SHALL open the Locked filter and `?tab=completed` the Completed filter.

#### Scenario: Old link
- **WHEN** a learner opens `/learning-development/learn/exams?tab=completed`
- **THEN** Courses & Trainings opens on Exams with Completed selected
