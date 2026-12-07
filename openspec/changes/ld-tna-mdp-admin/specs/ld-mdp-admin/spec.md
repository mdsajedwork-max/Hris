## Purpose

Gives HR the admin view of a TNA cycle: every eligible employee's MDP with filters and an MDP count, the actions HR needs on exceptions, Export-1 and Export-2, the cycle dashboard, closing the cycle, and the demand report that planning starts from.

## ADDED Requirements

### Requirement: MDPs tab
A published or closed cycle in TNA Cycles SHALL have an **MDPs** tab. It SHALL list one row per employee eligible for the cycle (businesses and levels), whether or not they have an MDP, with staff ID, name, designation, department, cluster, level, business, supervisor, status ("Not started" when there is no MDP) and number of trainings. Details SHALL come from the MDP's record once submitted, and from the employee master otherwise. The tab SHALL show the **MDP count**: how many rows match the filters. The rows SHALL be shown 25 at a time.

#### Scenario: Count
- **WHEN** HR opens the MDPs tab of the sample cycle
- **THEN** every eligible employee is listed, and the count equals the number of rows

#### Scenario: Not started
- **WHEN** an eligible employee has no MDP
- **THEN** their row shows "Not started" and no trainings

### Requirement: Filters
The MDPs tab SHALL filter by business, department, cluster, level, status, category (rows with at least one line in it), training title (rows with a line on that course or Additional title), and supervisor, and search by name or staff ID. Filters SHALL combine, the count SHALL follow them, and "Clear all" SHALL remove them.

#### Scenario: Combine
- **WHEN** HR picks business Foods and status Pending HR
- **THEN** only Foods employees whose MDP is Pending HR are listed, and the count says how many

#### Scenario: By training
- **WHEN** HR picks the training "Excel Essentials – Basic Level"
- **THEN** only employees with a line on that course are listed

### Requirement: Row actions
Each row with an MDP SHALL offer **View** (the MDP with its lines, statuses and log) and, when Approved, **Print**. HR SHALL be able to **Override status** to any MDP status with a required reason. The trainings keep their statuses, and the log records the old and new status and the reason. For an MDP in Pending Supervisor HR SHALL be able to **Reassign supervisor** to another employee (not the employee themselves) with a required reason. The MDP's recorded supervisor changes, its waiting time restarts from the reassignment, and the log records it. Both SHALL be confirmed in place.

#### Scenario: Override
- **WHEN** HR overrides an MDP from Pending HR to Pending Supervisor with "Supervisor asked to review again"
- **THEN** its status changes, its trainings keep their statuses, and the log shows both statuses and the reason

#### Scenario: Reassign
- **WHEN** HR reassigns a waiting MDP from a Manager to the department head with "Manager on leave"
- **THEN** it waits for the head as supervisor, from today, and the log records it

#### Scenario: Reason required
- **WHEN** HR overrides or reassigns without a reason
- **THEN** it is refused with "Give a reason"

### Requirement: Add MDP on behalf
While the cycle is open, HR SHALL be able to start an MDP for an eligible employee who has none, fill it with the same lists, limits and checks as the employee would, and submit it for them. Its lines SHALL have source HR, it SHALL go to Pending Supervisor like any submitted MDP, and the log SHALL record that HR added it. Contact details SHALL be optional when HR submits.

#### Scenario: On behalf
- **WHEN** HR adds and submits an MDP for an employee with none
- **THEN** it is Pending Supervisor with HR lines, the employee sees it in My MDP, and their supervisor sees it in Team MDPs

### Requirement: Exports
The MDPs tab SHALL export the rows the filters show as CSV:
- **Export-1**, one row per employee: Staff ID, Name, Designation, Level, Department, Cluster, Business, Email, Mobile, Supervisor, Period, Status, Soft Skills 1–2, IT Skills 1–2, Physio, Functional 1–n (as many columns as the most any row has), Additional 1–2.
- **Export-2**, one row per employee × training: SL, Enroll Number, Name, Designation, Cluster Department, Training Name, Training Category, Level, Business, Line Status, Approved By, Approved On. Approved By and Approved On SHALL come from the log entry that gave the line its current status.

Employees without an MDP SHALL appear in Export-1 with status "Not started" and no trainings, and SHALL NOT appear in Export-2. Rejected lines SHALL appear in Export-2 with their status and SHALL NOT appear in Export-1's training columns. Files SHALL open correctly in Excel, including commas and non-English characters.

#### Scenario: Export-2 rows
- **WHEN** HR exports Export-2 for a filter showing 3 MDPs with 4, 5 and 6 lines
- **THEN** the file has a header and 15 rows, numbered from 1

#### Scenario: Export-1 columns
- **WHEN** the most Functional trainings on any shown MDP is 3
- **THEN** Export-1 has Functional 1, Functional 2 and Functional 3 columns

### Requirement: Dashboard
A published or closed cycle SHALL have a **Dashboard** tab with:
- **Submission tracker:** eligible, submitted (any status past Draft) and approved counts, overall and by business, cluster and level;
- **Waiting past the SLA:** Pending Supervisor MDPs past 3 working days, oldest first, with supervisor and days;
- **Demand heatmap:** for each training with demand, the headcount by level and by cluster, counting lines that are not Rejected or Deferred on MDPs past the employee, largest training first;
- **Additional requests:** each Additional title (ignoring case and extra spaces) with In-house or External, how many asked, and their status;
- **Data exceptions:** designations with no level among eligible employees, employees with no supervisor in the master, and MDPs with a supervisor entered by hand.

Each count SHALL open the MDPs tab with the matching filter where one exists.

#### Scenario: Tracker
- **WHEN** HR opens the Dashboard of the sample cycle
- **THEN** it shows eligible, submitted and approved counts that match the MDPs tab's filters for those statuses

#### Scenario: Heatmap
- **WHEN** 12 Junior and 3 Mid employees have a line still wanted on Presentation Skills
- **THEN** its heatmap row shows Junior 12 and Mid 3

### Requirement: Close a cycle
HR SHALL be able to close a Published cycle on or after its close date (closing on the close date ends submissions for the rest of that day), confirmed in place with the counts of MDPs in Pending Supervisor, Pending HR and Draft. Closing SHALL make it Closed with the date closed. In a Closed cycle employees and supervisors SHALL only view MDPs. Draft MDPs SHALL stay Draft and never count as demand. HR SHALL go on deciding what is left (see HR review). Closing SHALL allow another cycle to be published. A Closed cycle SHALL NOT be reopened or deleted.

#### Scenario: Too early
- **WHEN** HR tries to close a cycle before its close date
- **THEN** close is not offered, and the page says from when it can be closed

#### Scenario: Close
- **WHEN** HR closes 2026-2027 on or after its close date and confirms
- **THEN** it shows Closed, Team MDPs and My MDP show its MDPs read-only, and HR review lists what is left

### Requirement: Demand report
A Closed cycle SHALL have a **Demand report** tab listing the HR Approved lines: for each course, the headcount in total and by level, by cluster and by location, largest first, with Additional lines kept as new courses listed by title. It SHALL show how many lines are still undecided (not yet HR Approved, Rejected or Deferred), and SHALL export as CSV with one row per course × level × cluster × location and its headcount.

#### Scenario: Report
- **WHEN** HR opens the Demand report of a closed cycle where 20 people have Excel Essentials HR Approved
- **THEN** Excel Essentials shows 20, split by level, cluster and location

#### Scenario: Export
- **WHEN** HR exports the demand report
- **THEN** the CSV has one row per course × level × cluster × location with a headcount, and the headcounts add up to the approved lines
