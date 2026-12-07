## Purpose

Defines the figures and charts Learning Overview shows an L&D admin on each tab: only what they act on, with trends over time.

## ADDED Requirements

### Requirement: KPI cards with trends
The page header SHALL show four KPI cards: Enrolled, Completion rate, Overdue and Pass rate. Each SHALL show its current value, a sparkline over the last 12 months and the change against the previous month (up or down, coloured by whether the change is good).

#### Scenario: Completion up
- **WHEN** completion rate rose from 58% last month to 62% this month
- **THEN** the Completion rate card shows 62% and "+4% vs last month" in green

### Requirement: Overview tab
The Overview tab SHALL show: learning activity as an area chart of starts and completions per month (last 12 months); enrollment status as a donut with completion % in the middle, each part opening People filtered by that status; department progress as sorted horizontal bars with a company-average marker, each opening People filtered by that department; and a Needs action list of overdue learners and trainings pending review, each linking to its page. It SHALL NOT show the insight tiles, funnel, man-hours, catalogue, upcoming sessions or top performers.

#### Scenario: Department click
- **WHEN** the admin clicks the Finance bar
- **THEN** People opens filtered to Finance

### Requirement: Courses tab
The Courses tab SHALL show the top 5 courses by enrollment, completion versus overdue per course as stacked bars, and a course list with title, enrolled, a progress bar, pass rate and an overdue badge; a row SHALL open the course's analytics.

#### Scenario: Open a course
- **WHEN** the admin clicks a course row
- **THEN** that course's analytics open

### Requirement: Assessments tab
The Assessments tab SHALL show the pass-rate trend per month (last 12 months), the score distribution with the pass mark marked, the verification queue only when it has items (admins), and the 5 hardest questions with their correct-answer rate.

#### Scenario: Empty verify queue
- **WHEN** no result waits for verification
- **THEN** the verification queue is not shown

### Requirement: People tab
The People tab SHALL have three filters (search by name or ID, department, learning status), Top performers (the top 3 as a podium, then a ranked list, by this year or all time, by department), and a people list with name, department, number of courses, a progress bar and status; a row SHALL open the learner's profile.

#### Scenario: Filter by status
- **WHEN** the admin picks Overdue in the status filter
- **THEN** only people with an overdue course are listed

### Requirement: Chart style
Charts SHALL use one style: smooth curves with a soft gradient fill, rounded bar ends, light gridlines, a tooltip on hover or focus with the exact value, the card's key number above the chart, and colours that work in light and dark mode.

#### Scenario: Hover a point
- **WHEN** the admin hovers a month on the activity chart
- **THEN** a tooltip shows that month's starts and completions
