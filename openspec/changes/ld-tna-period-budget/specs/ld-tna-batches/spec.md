## MODIFIED Requirements

### Requirement: Batches
For a course HR SHALL add a batch with:
- an audience by level, cluster, location and business (none ticked means everyone approved for the course);
- a start and end date within the cycle's training period, the end not before the start;
- delivery In person or Online;
- a capacity of at least 1;
- its expenses (see Batch expenses). A new batch SHALL start with one per-person **Course fee** line at the course's cost per head;
- optionally a trainer (an internal trainer or an external facilitator from the trainer list) and, for in-person delivery, a venue.

The batch SHALL show its planned total and its cost per head: the planned total divided by people placed, or by capacity while nobody is placed. HR SHALL edit a batch's dates, delivery, expenses and capacity while it has no training, and delete it, which returns its people to the pool. Actual amounts SHALL stay editable after its training exists.

When the cycle has a budget, the batch editor SHALL show every warning that saving the batch would raise (see Training budget), and SHALL still allow saving. Examples: "This batch takes the IT Skills budget over by 20,000", "This batch is 12,000 over the average per batch".

#### Scenario: Add a batch
- **WHEN** HR adds an in-person batch of Excel Essentials for Junior in the Sales cluster, 1–15 March, capacity 15, with a Course fee of 2,000 per person
- **THEN** the batch is listed with those details, a planned total of 30,000 once filled, and 2,000 per head

#### Scenario: Dates outside the training period
- **WHEN** the cycle trains from 01-Sep-2026 to 30-Jun-2027 and HR sets a start date in August 2026
- **THEN** it is refused with "Dates must fall between 01-Sep-2026 and 30-Jun-2027"

#### Scenario: Over budget warning
- **WHEN** IT Skills has 10,000 left of its budget and HR prepares an Excel Essentials batch that would place 15 people at 2,000 per head
- **THEN** the editor warns "This batch takes the IT Skills budget over by 20,000", and the batch can still be added

#### Scenario: Trainer and venue
- **WHEN** HR sets trainer Rafiq Hasan and venue "Training Room 2" on an in-person batch
- **THEN** the batch shows them, and the calendar shows them when hovering the batch

## ADDED Requirements

### Requirement: Batch expenses
A batch's cost SHALL be a list of expense lines. Each line SHALL hold:
- a **head**: Course fee, Trainer fee, Venue, Materials, Food & refreshments, Travel & stay, Certificates & printing or Other;
- a **basis**: fixed, or per person;
- a **planned amount**, a whole number of at least 0: the line's total when fixed, or the amount per person;
- a **note**, such as a supplier.

A line's planned cost SHALL be its amount when fixed, or its amount times the people placed (capacity while nobody is placed) when per person. The batch's planned total SHALL be the sum of its lines.

After delivery HR SHALL record each line's **actual** amount, a whole number of at least 0, with a bill or reference note. HR MAY add a line that was not planned, with only an actual amount. The batch's actual total SHALL be the sum of the actual amounts recorded. A batch with no actual recorded SHALL show "Actual not recorded".

A batch stored before expense lines existed SHALL be read as one per-person Course fee line at its old cost per head.

#### Scenario: Planned breakdown
- **WHEN** a batch of 25 people has Trainer fee 20,000 fixed, Venue 5,000 fixed, Food 400 per person and Materials 200 per person
- **THEN** its planned total is 40,000 and its cost per head is 1,600

#### Scenario: Actual after delivery
- **WHEN** after delivery HR records Trainer fee 20,000 (bill SB-114), Venue 4,500 and Food 9,600, and adds Travel 3,000 that was not planned
- **THEN** the batch's actual total is 37,100, and each line shows planned against actual

#### Scenario: Old batch
- **WHEN** a batch saved with a cost of 2,000 per head is opened
- **THEN** it shows one per-person Course fee line of 2,000

### Requirement: E-learning course plans
The Plan tab SHALL show two sections:
- **Trainings**: the live trainings from the MDPs' training lines, planned in batches. Their column and labels SHALL say "Training", in Plan and in the Calendar.
- **E-learning courses**: one row per e-learning course in the cycle's approved MDPs' Course column, by catalogue course or, for one asked for by title, by its title. Each row SHALL show the course, its skill, the number of employees enrolled, planned and actual.

E-learning courses run for everyone at once and have no batches. For each one HR SHALL plan expense lines like a batch's: the same heads, fixed or per person, with per-person lines counting everyone enrolled. A course not costed yet SHALL start from its catalogue cost per person as a Course fee. HR SHALL record actual amounts with a bill or reference. Course plans SHALL be editable once the cycle is published.

A course's planned and actual SHALL count in the budget's total, in its skill's category, and under "Training or course". Month figures SHALL count trainings only. The average per training or course SHALL divide the total by the trainings and e-learning courses with approved demand.

#### Scenario: Cost an e-learning course
- **WHEN** two approved MDPs ask for "Excel Formulas & Functions – Level 1" and HR plans a Course fee of 1,000 per person
- **THEN** the course shows 2 enrolled and planned 2,000, and the budget's total and IT Skills include 2,000

#### Scenario: Labels
- **WHEN** HR opens Plan
- **THEN** the batch table's column reads "Training", and e-learning courses are listed separately below it
