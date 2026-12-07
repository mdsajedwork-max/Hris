## Purpose

The annual view of a closed TNA cycle (doc §3 S4, E1): a September-to-June calendar of batches against approved demand, and the cycle's training budget with committed and actual spend.

## ADDED Requirements

### Requirement: Annual training calendar
A Closed cycle in TNA Cycles SHALL have a **Calendar** tab, before Plan, for the L&D Admin. It SHALL show:
- one column per month from September of the cycle's first year to June of its second;
- one row per course with at least one HR Approved, Scheduled, Enrolled, Completed or No-show line, largest demand first, with Additional lines kept as new courses listed by title.

Each cell SHALL show the batches of that course starting in that month, with people placed and seats. Each row SHALL show the people still to place. A totals row SHALL show, per month, the number of batches, people placed and planned cost, and SHALL mark months with no batch.

Selecting a course SHALL open it on the Plan tab. Selecting an empty cell SHALL open the Plan tab with a new batch of that course whose start date is the 1st of that month, or the earliest allowed date if that has passed.

#### Scenario: Year at a glance
- **WHEN** Excel Essentials has 20 approved, one batch of 15 starting in March and 5 still to place
- **THEN** its row shows the March batch as 15/15 and 5 to place, and March's total counts 1 batch and 15 people

#### Scenario: Plan from the calendar
- **WHEN** HR selects Excel Essentials' empty November cell
- **THEN** the Plan tab opens Excel Essentials with a new batch starting 1 November

### Requirement: Training budget
On the Calendar tab HR SHALL set the cycle's training **budget**: a total, and optionally an amount for each category (Soft Skills, IT Skills, Physio, Functional, Additional). Amounts SHALL be whole numbers of at least 0. The category amounts SHALL NOT add up to more than the total, and saving them would refuse with "Category amounts add up to more than the total".

For the total, and for each category with an amount, the tab SHALL show:
- **committed**: people placed or enrolled (Scheduled, Enrolled, Completed or No-show) in the cycle's batches × each batch's cost per head;
- **actual**: people enrolled (Enrolled, Completed or No-show) × cost per head;
- **remaining**: budget minus committed.

Committed above the budget SHALL be flagged as over budget. A batch's category SHALL be its course's category, and a course kept as a new course SHALL count as Additional. With no budget set, nothing SHALL be checked.

#### Scenario: Set a budget
- **WHEN** HR sets a total of 500,000 with IT Skills 150,000
- **THEN** the tab shows committed, actual and remaining for the total and for IT Skills

#### Scenario: Categories over the total
- **WHEN** HR sets a total of 100,000 with Soft Skills 80,000 and IT Skills 40,000
- **THEN** it is refused with "Category amounts add up to more than the total"

#### Scenario: Over budget
- **WHEN** IT Skills batches commit 160,000 against an IT Skills budget of 150,000
- **THEN** IT Skills shows over budget by 10,000
