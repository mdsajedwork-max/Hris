## MODIFIED Requirements

### Requirement: Annual training calendar
A Closed cycle in TNA Cycles SHALL have a **Calendar** tab, before Plan, for the L&D Admin. It SHALL show:
- one column per month of the cycle's training period, from the month it starts to the month it ends;
- one row per course with at least one HR Approved, Scheduled, Enrolled, Completed or No-show line, largest demand first, with Additional lines kept as new courses listed by title.

Each cell SHALL show the batches of that course starting in that month, with people placed and seats. Each row SHALL show the people still to place. A totals row SHALL show, per month, the number of batches, people placed and planned cost, and SHALL mark months with no batch.

Selecting a course SHALL open it on the Plan tab. Selecting an empty cell SHALL open the Plan tab with a new batch of that course. Its start date SHALL be the 1st of that month, or the training period's start if later, or the earliest allowed date if that has passed.

#### Scenario: Year at a glance
- **WHEN** Excel Essentials has 20 approved, one batch of 15 starting in March and 5 still to place
- **THEN** its row shows the March batch as 15/15 and 5 to place, and March's total counts 1 batch and 15 people

#### Scenario: Plan from the calendar
- **WHEN** HR selects Excel Essentials' empty November cell
- **THEN** the Plan tab opens Excel Essentials with a new batch starting 1 November

#### Scenario: A different training period
- **WHEN** the cycle trains from 01-Jan-2027 to 31-Dec-2027
- **THEN** the calendar's columns are January to December 2027

### Requirement: Training budget
**The budget.** The cycle's training budget SHALL be:
- a **total**, set in Setup before publishing;
- optional **allocations**: an amount for any category (Soft Skills, IT Skills, Physio, Functional, Additional), any month of the training period, any course with approved demand, and any batch.

The total and each allocation MAY be broken down by expense head, with the parts not above its amount ("The heads add up to more than the amount").

**Rules for amounts.** Amounts SHALL be whole numbers of at least 0. The category amounts SHALL NOT add up to more than the total; saving them SHALL refuse with "Category amounts add up to more than the total". Month, course and batch allocations MAY add up to more than the total. The total and every allocation SHALL stay editable after publishing, on the Calendar tab and in the batch editor.

**Figures.** For the total, each category, each month, each course and each batch, the Calendar tab SHALL show:
- **budget**: its amount, or none;
- **planned**: the planned totals of the batches it covers;
- **actual**: the actual totals recorded on those batches;
- **remaining**: budget minus planned.

Each figure SHALL break down by expense head. A batch counts against:
- its course's category (a course kept as a new course counts as Additional);
- the month it starts in;
- its course.

**Warnings.** Warnings SHALL never block saving. They SHALL be raised for:
- a batch, course, month or category planned above its allocation;
- a course with approved demand planned above the **average per course**: the total divided by the number of courses with approved demand;
- a batch planned above the **average per batch**: the total divided by the number of batches planned in the cycle, counting the one being saved.

Planned above the total SHALL be allowed. While it is, the Calendar and Plan tabs SHALL show "Planned spend is X over the total budget. Raise the total" until HR raises the total or planned spend falls back within it.

With no budget total, nothing SHALL be checked.

#### Scenario: Set a budget
- **WHEN** HR sets a total of 500,000 in Setup and, on the Calendar tab, IT Skills 150,000 and March 80,000
- **THEN** the tab shows budget, planned, actual and remaining for the total, IT Skills and March

#### Scenario: Categories over the total
- **WHEN** HR sets a total of 100,000 with Soft Skills 80,000 and IT Skills 40,000
- **THEN** it is refused with "Category amounts add up to more than the total"

#### Scenario: Over an allocation
- **WHEN** Excel Essentials has a course allocation of 50,000 and its batches plan 60,000
- **THEN** Excel Essentials shows over budget by 10,000

#### Scenario: Over the average
- **WHEN** the total is 1,000,000 with 20 courses of approved demand, and Excel Essentials, with no allocation of its own, plans 65,000
- **THEN** Excel Essentials is flagged 15,000 above the average per course of 50,000

#### Scenario: Over the total
- **WHEN** planned spend reaches 1,050,000 against a total of 1,000,000
- **THEN** batches can still be saved, and the Calendar and Plan tabs say "Planned spend is 50,000 over the total budget. Raise the total" until HR sets the total to at least 1,050,000

#### Scenario: Breakdown by head
- **WHEN** March's batches plan Trainer fee 60,000, Venue 15,000 and Food 25,000
- **THEN** March shows planned 100,000, broken down by those heads, against its allocation
