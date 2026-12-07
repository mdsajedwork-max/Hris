## MODIFIED Requirements

### Requirement: Demand report
For a Closed cycle, the Demand view of the Collect stage SHALL offer a **Report** view beside the folder drill-down. It SHALL list the HR Approved lines, including those since Scheduled in a batch, Enrolled, Completed or No-show: for each course, the headcount in total and by level, by cluster and by location, largest first, with Additional lines kept as new courses listed by title. It SHALL show how many lines are still undecided (not yet HR Approved, Rejected or Deferred), and SHALL export as CSV with one row per course × level × cluster × location and its headcount.

#### Scenario: Report
- **WHEN** HR opens the Demand Report of a closed cycle where 20 people have Excel Essentials HR Approved
- **THEN** Excel Essentials shows 20, split by level, cluster and location

#### Scenario: Export
- **WHEN** HR exports the demand report
- **THEN** the CSV has one row per course × level × cluster × location with a headcount, and the headcounts add up to the approved lines

#### Scenario: After delivery
- **WHEN** 5 of those 20 lines become Completed and 2 No-show
- **THEN** Excel Essentials still shows 20

#### Scenario: Open cycle
- **WHEN** the selected cycle is Published
- **THEN** Demand shows the folder drill-down only, with no Report
