## MODIFIED Requirements

### Requirement: Batches
For a course HR SHALL add a batch with:
- an audience by level, cluster, location and business (none ticked means everyone approved for the course);
- a start and end date between 1 September of the cycle's first year and 30 June of its second, the end not before the start;
- delivery In person or Online;
- a capacity of at least 1;
- a cost per head, defaulting to the course's cost per head;
- optionally a trainer (an internal trainer or an external facilitator from the trainer list) and, for in-person delivery, a venue.

The batch SHALL show its total cost: people placed × cost per head. HR SHALL edit a batch's dates, delivery, cost and capacity while it has no training, and delete it, which returns its people to the pool. When the cycle has a budget, the batch editor SHALL warn "This batch takes the <total or category name> budget over by X" if saving it would take committed spend over the total, or over the amount of the course's category, and SHALL still allow saving.

#### Scenario: Add a batch
- **WHEN** HR adds an in-person batch of Excel Essentials for Junior in the Sales cluster, 1–15 March, capacity 15, cost 2,000 per head
- **THEN** the batch is listed with those details and its total cost once filled

#### Scenario: Dates outside the year
- **WHEN** HR sets a start date in August of the cycle's first year
- **THEN** it is refused with "Dates must fall between 01-Sep-<first year> and 30-Jun-<second year>"

#### Scenario: Over budget warning
- **WHEN** IT Skills has 10,000 left of its budget and HR prepares an Excel Essentials batch that would place 15 people at 2,000 per head
- **THEN** the editor warns "This batch takes the IT Skills budget over by 20,000", and the batch can still be added

#### Scenario: Trainer and venue
- **WHEN** HR sets trainer Rafiq Hasan and venue "Training Room 2" on an in-person batch
- **THEN** the batch shows them, and the calendar shows them when hovering the batch

### Requirement: Create training from a batch
A batch SHALL offer **Create training**. It opens the training create flow pre-filled with the course's catalogue folder and title, the placed people as one pick, the batch dates, online delivery when the batch is online, and the batch's trainer and venue when set. Saving SHALL link the training to the batch. When the linked training is published, every placed person among its participants SHALL have their line become **Enrolled**. A placed person not among the participants SHALL go back to the pool (HR Approved). People HR added in the wizard who had no line for the course SHALL be enrolled in the training without a line. A batch with a training SHALL show the training's status and how many are enrolled, and SHALL no longer change its people. A course kept as a new course SHALL need a catalogue Type first: Create training SHALL say so and link to the course lister.

#### Scenario: Enrol
- **WHEN** HR creates and publishes the training of a batch with 15 people placed
- **THEN** their 15 lines become Enrolled, the batch shows the training as published with 15 enrolled, and each person has the training's invitation

#### Scenario: Taken out in the wizard
- **WHEN** HR removes one placed person in the wizard before publishing
- **THEN** that person's line is HR Approved again and back in the pool
