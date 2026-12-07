## MODIFIED Requirements

### Requirement: Batches
For a course HR SHALL add a batch with:
- an audience by level, cluster, location and business (none ticked means everyone approved for the course);
- a start and end date between 1 September of the cycle's first year and 30 June of its second, the end not before the start;
- delivery In person or Online;
- a capacity of at least 1;
- a cost per head, defaulting to the course's cost per head.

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
