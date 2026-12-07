# ld-admin-learner-profiles Specification

## Purpose
Lets an L&D admin find any employee, see their full learning record and analytics on one page, and see the company's top learners by points from the Overview.

## Requirements

### Requirement: Admin only
The leaderboard, the learner search and the learner profile page SHALL be available to the admin role only. Trainers and employees SHALL NOT see the top-performers card or open a learner profile, even though trainers can open other Manage pages.

#### Scenario: Trainer opens a profile link
- **WHEN** a user in the trainer role opens a learner profile URL
- **THEN** the page is blocked in the same way as other pages outside their access

#### Scenario: Trainer views Overview
- **WHEN** a user in the trainer role opens Overview
- **THEN** no top-performers card is shown

### Requirement: Top performers on Overview
The Overview tab SHALL show a Top performers card ranking employees by points earned, highest first, defaulting to the current year with a switch to all time, and a department filter (all departments by default). It SHALL list the top 10 with rank, name, department and points, and each row SHALL open that person's profile. Employees with 0 points SHALL NOT be listed. Ties SHALL be broken by name.

#### Scenario: Default view
- **WHEN** an admin opens Overview
- **THEN** the card lists up to 10 employees with the most points earned this year, highest first

#### Scenario: All time
- **WHEN** the admin switches the card to all time
- **THEN** the ranking uses all points ever earned

#### Scenario: Department filter
- **WHEN** the admin picks the Engineering department
- **THEN** only Engineering employees are ranked, with ranks starting at 1

#### Scenario: Nobody has points
- **WHEN** no employee in the selection has earned points in the period
- **THEN** the card shows an empty message instead of a list

#### Scenario: Open a profile from the leaderboard
- **WHEN** the admin clicks a ranked row
- **THEN** that employee's learner profile opens

### Requirement: Search people
The People tab SHALL have a text search that matches employee name or employee ID, case-insensitively and by substring, applied together with the existing filters. The CSV export SHALL contain exactly the rows shown. Each row SHALL open that person's learner profile.

#### Scenario: Search by name
- **WHEN** the admin types "nad" in the search
- **THEN** only employees whose name contains "nad" in any case are listed

#### Scenario: Search by ID with a filter
- **WHEN** the admin types "E10" and has the HR department filter set
- **THEN** only HR employees whose ID contains "E10" are listed

#### Scenario: No match
- **WHEN** the search matches nobody
- **THEN** an empty message is shown and export is disabled

### Requirement: Learners directory
The Manage menu SHALL have a Learners page listing every employee, enrolled or not, with a name or employee ID search (case-insensitive substring) and a department filter, showing enrolled, completed, average progress and points this year. Each row SHALL open that person's learner profile.

#### Scenario: Find someone not enrolled
- **WHEN** the admin searches for an employee who has never been enrolled
- **THEN** they are listed with 0 enrolled and a dash for average progress, and can open their profile

#### Scenario: No match
- **WHEN** the search matches nobody
- **THEN** an empty message is shown

### Requirement: Learner profile page
Each employee SHALL have a learner profile page showing:
- identity: name, employee ID, department, designation, employment type;
- figures: points this year and all time, company rank by points this year, trainings enrolled, completed, in progress, overdue, average progress, final-test pass rate, live-session attendance rate, and man-hours;
- every enrollment (e-learning and live): title, kind, status, progress, best final score and attempts used (e-learning with a final), sessions attended (live), completion date and points earned;
- live-session attendance: present, late and absent counts;
- assessments: pre-assessment and best final score per course where both exist;
- certificates earned.

Figures that do not apply SHALL show a dash, not zero (for example, pass rate when the person has no final tests). An unknown employee ID SHALL show a not-found message with a way back to Overview.

#### Scenario: Profile figures
- **WHEN** an admin opens the profile of an employee with 4 enrollments, 2 completed and 1 overdue
- **THEN** the page shows 4 enrolled, 2 completed, 1 overdue and that employee's points and rank

#### Scenario: Enrollment list
- **WHEN** the employee has one e-learning course with a final test and one live training
- **THEN** the course row shows progress, best final score and attempts, and the live row shows sessions attended

#### Scenario: Not applicable figures
- **WHEN** the employee has no course with a final test
- **THEN** pass rate shows a dash

#### Scenario: No enrollments
- **WHEN** the employee has never been enrolled
- **THEN** the identity and zero figures show with an empty message for trainings

#### Scenario: Unknown employee
- **WHEN** the admin opens a profile for an ID that does not exist
- **THEN** a not-found message and a link back to Overview are shown

#### Scenario: Rank matches the leaderboard
- **WHEN** an employee is 3rd on this year's all-department leaderboard
- **THEN** their profile shows rank 3
