## Purpose

Turns the approved demand of a closed TNA cycle into training batches: checks each course against the minimum batch size, builds batches by audience with dates, delivery, capacity and cost, fills them by priority with a waitlist, enrols people through the training wizard, and lets HR assign mandatory courses directly.

## ADDED Requirements

### Requirement: Plan tab
A Closed cycle in TNA Cycles SHALL have a **Plan** tab listing every course with at least one HR Approved, Scheduled or Enrolled line, largest first. Each course SHALL show: approved total, placed in batches, enrolled, waiting on a waitlist, deferred, and still to place, plus its batches. The tab SHALL show the cycle's **minimum batch size** (default 10, a whole number of at least 1), which HR can change. Only the L&D Admin SHALL see it.

#### Scenario: Courses
- **WHEN** HR opens the Plan tab of a closed cycle where 20 people have Excel Essentials approved
- **THEN** Excel Essentials shows 20 approved, 0 placed, 20 to place

#### Scenario: Minimum
- **WHEN** HR sets the minimum batch size to 12
- **THEN** batches are checked against 12 from then on

### Requirement: Batches
For a course HR SHALL add a batch with:
- an audience by level, cluster, location and business (none ticked means everyone approved for the course);
- a start and end date between 1 September of the cycle's first year and 30 June of its second, the end not before the start;
- delivery In person or Online;
- a capacity of at least 1;
- a cost per head, defaulting to the course's cost per head.

The batch SHALL show its total cost: people placed × cost per head. HR SHALL edit a batch's dates, delivery, cost and capacity while it has no training, and delete it, which returns its people to the pool.

#### Scenario: Add a batch
- **WHEN** HR adds an in-person batch of Excel Essentials for Junior in the Sales cluster, 1–15 March, capacity 15, cost 2,000 per head
- **THEN** the batch is listed with those details and its total cost once filled

#### Scenario: Dates outside the year
- **WHEN** HR sets a start date in August of the cycle's first year
- **THEN** it is refused with "Dates must fall between 01-Sep-<first year> and 30-Jun-<second year>"

### Requirement: Auto-fill, priority and waitlist
Adding a batch SHALL fill it from the course's approved lines that match its audience and are not yet placed, ordered by: source Supervisor, then HR, then Self; then earliest submit; then staff ID. Lines up to capacity SHALL become **Scheduled** in the batch; the rest of the matching lines SHALL go onto the batch's **waitlist**. A person SHALL be placed at most once per course. A later batch of the same course SHALL take matching people from earlier waitlists first, in their order. HR SHALL be able to remove a placed person, whose line goes back to HR Approved and to the pool, and to move a waitlisted person in when the batch has a free seat.

#### Scenario: Priority
- **WHEN** a batch of 2 seats matches three approved lines: one added by the supervisor, and two of the employees' own submitted on 2 and 5 July
- **THEN** the supervisor's line and the 2 July line are Scheduled, and the 5 July line is on the waitlist

#### Scenario: Waitlist first
- **WHEN** HR adds a second batch of the same course with free seats
- **THEN** it first takes the people on the first batch's waitlist

### Requirement: Below the minimum
An in-person batch with fewer people placed than the minimum batch size SHALL be marked "Below minimum (n of m)". For such a course HR SHALL be able to:
- **merge**: widen the batch's audience, which fills it again from the pool;
- **run online**: switch the batch to online, where no minimum applies;
- **defer**: turn every unplaced and waitlisted line of the course into Deferred with the reason "Below minimum batch size", confirmed in place.

#### Scenario: Below minimum
- **WHEN** an in-person batch has 4 people and the minimum is 10
- **THEN** it shows "Below minimum (4 of 10)" with Merge, Run online and Defer

#### Scenario: Defer
- **WHEN** HR defers a course's remaining lines
- **THEN** they show Deferred with "Below minimum batch size", and the course shows them as deferred

### Requirement: Create training from a batch
A batch SHALL offer **Create training**. It opens the training create flow pre-filled with the course's catalogue folder and title, the placed people as one pick, the batch dates, and online delivery when the batch is online. Saving SHALL link the training to the batch. When the linked training is published, every placed person among its participants SHALL have their line become **Enrolled**. A placed person not among the participants SHALL go back to the pool (HR Approved). People HR added in the wizard who had no line for the course SHALL be enrolled in the training without a line. A batch with a training SHALL show the training's status and how many are enrolled, and SHALL no longer change its people. A course kept as a new course SHALL need a catalogue Type first: Create training SHALL say so and link to the course lister.

#### Scenario: Enrol
- **WHEN** HR creates and publishes the training of a batch with 15 people placed
- **THEN** their 15 lines become Enrolled, the batch shows the training as published with 15 enrolled, and each person has the training's invitation

#### Scenario: Taken out in the wizard
- **WHEN** HR removes one placed person in the wizard before publishing
- **THEN** that person's line is HR Approved again and back in the pool

### Requirement: HR direct assignment
On the Plan tab HR SHALL be able to **assign** a course of the cycle directly, outside the MDP (doc §6), to an audience chosen by levels, clusters, locations, businesses or named employees. People with an MDP in the cycle SHALL get an HR line for that course on it (source HR, HR Approved) unless they already have a line on that course. People without an MDP SHALL get a new Approved MDP holding just that HR line, marked "Assigned by HR". A Draft MDP never submitted before close SHALL have its own lines set aside as Rejected ("Not submitted before close") and SHALL hold the HR line, Approved and marked "Assigned by HR". The log SHALL record the assignment. Those lines SHALL then be placed like any approved line.

#### Scenario: Mandatory course
- **WHEN** HR assigns Bangladesh Labour Law to every employee in the Factory cluster
- **THEN** each of them has an HR line on it, HR Approved, and the course's "to place" count includes them
