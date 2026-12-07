# ld-learning-overview Specification

## Purpose
Gives HR and L&D Admins one place to see who is enrolled in which training, how far each person has got, who is overdue, and how people score on assessments (FDD-02 FR-10.1 to FR-10.4, FR-4.4, FR-4.5).

## Requirements

### Requirement: Progress records
Every enrollment (a published or archived training, crossed with each of its participants) SHALL have a progress record with:
- status (Not started, In progress, Completed);
- progress percent (0 to 100);
- start and completion dates;
- for e-learning: lessons completed, and assessment attempts (each with the kind (pre or final), date, marks, total, passed, and the answer per question: correct, wrong or skipped);
- for live trainings: sessions attended.

Until a learner portal exists, records SHALL be generated deterministically, so the same data gives the same records. People added to a training after generation SHALL start as Not started.

#### Scenario: Stable mock data
- **WHEN** the page is reloaded
- **THEN** every figure on the overview is unchanged

#### Scenario: Completed has a passing attempt
- **WHEN** an e-learning record with a required final assessment is Completed
- **THEN** its latest final attempt is passed and its progress is 100

### Requirement: Simulating time
The dev simulator SHALL offer "Simulate a week", which moves records forward:
- some Not started become In progress;
- In progress gain progress and may take assessment attempts;
- some finish.

It SHALL also offer "Reset progress", which regenerates the records.

#### Scenario: Simulate a week
- **WHEN** the user presses "Simulate a week"
- **THEN** the completed count does not go down, and the average progress rises or stays the same

### Requirement: Learning Overview page
The Learning & Development menu SHALL include "Learning Overview" as its first item. The page SHALL show:
- hero figures: enrolled people (distinct), active learners (in progress), completed enrollments, average progress, pass rate (passed final attempts over all final attempts), overdue enrollments (not completed after the training's finish date), and man-hours;
- a "Needs attention" panel with overdue learners, trainings whose finish date is within 7 days and whose completion is below 50%, and assessments with a pass rate below 60%;
- four tabs: Overview, Courses, Assessments and People.

Only the L&D Admin and Trainer roles SHALL see it.

#### Scenario: Overdue appears in attention
- **WHEN** a person has not completed a training whose finish date has passed
- **THEN** they are counted as overdue and the training appears in "Needs attention" with a link to its people

### Requirement: Overview tab
The Overview tab SHALL show:
- a status snapshot (completed, in progress, not started) as one stacked bar with counts;
- progress by department (average progress per department);
- man-hours by department;
- course operations: e-learning courses, published, pending, live trainings, and upcoming live sessions in the next 30 days.

Man-hours count a training's hours times its progress for e-learning, and sessions attended times the session hours for live training.

#### Scenario: Department bars
- **WHEN** Sales learners average 62% progress
- **THEN** the Sales bar shows 62%

### Requirement: Courses tab with assessment analytics
The Courses tab SHALL list every published or archived training with enrolled, completed, in progress, not started, average progress and average final score, sortable by those columns. Opening a training SHALL show its course-wise list of people (status, progress, attempts, start, completion, best score). For an e-learning course with a final assessment, it SHALL also show the assessment analytics:
- total attempts and pass rate;
- passed and failed;
- correct vs wrong vs skipped answers;
- a marks distribution in 10% bands;
- the five hardest questions (lowest correct rate);
- average score on the first attempt vs the latest.

#### Scenario: Hardest questions
- **WHEN** question 7 was answered correctly in 30% of attempts and no other question was lower
- **THEN** question 7 is listed first among the hardest questions with "30% correct"

### Requirement: Assessments tab
The Assessments tab SHALL show, across all e-learning courses: total attempts, pass rate, average score, a marks distribution in 10% bands, a pass rate per course, and the ten hardest questions with their course.

#### Scenario: No attempts yet
- **WHEN** no final attempts exist
- **THEN** the tab says "No assessment attempts yet" instead of empty charts

### Requirement: People tab with filters and export
The People tab SHALL filter by department, employment type, designation, learning status (any record not started, in progress, completed, or overdue), training, and an enrollment date range. The filters SHALL combine. It SHALL list matching employees with: enrolled trainings, completed, average progress, average best score and overdue count. "Export CSV" SHALL download exactly the filtered rows with those columns.

#### Scenario: Combined filters
- **WHEN** the user picks department Sales and status Overdue
- **THEN** only Sales employees with at least one overdue enrollment are listed

#### Scenario: Export
- **WHEN** 12 rows are shown and the user presses Export CSV
- **THEN** a CSV file with a header row and those 12 rows is downloaded
