## Purpose

Lets each employee submit one Management Development Plan (MDP) per TNA cycle: the trainings they need, chosen from lists filtered by their level and cluster within the cycle's limits, plus trainings not in the catalogue, with their details and supervisor recorded.

## ADDED Requirements

### Requirement: My MDP page
The L&D Learn menu SHALL have a **My MDP** item just after Dashboard. The page SHALL show the acting person's MDPs, one per cycle, each with the period, status, number of trainings chosen and the date submitted, and an attention panel saying what to do next. When a cycle is open for the person and they have no MDP in it, the page SHALL offer **Start MDP**; when they have one, the page SHALL open it instead of making a second (one MDP per employee per cycle).

#### Scenario: Open cycle, nothing started
- **WHEN** an employee opens My MDP while 2026-2027 is open until 18 November
- **THEN** the panel says "2026-2027 is open until 18-Nov-2026" and Start MDP is offered

#### Scenario: Only one per cycle
- **WHEN** an employee who already has a 2026-2027 MDP clicks Start MDP
- **THEN** their existing MDP opens

#### Scenario: No cycle
- **WHEN** no cycle is Published
- **THEN** the page says no TNA cycle is open and lists any earlier MDPs read-only

### Requirement: Open cycle reminder
While a cycle is open for the acting person and their MDP for it is not submitted, the Learn Dashboard SHALL show an attention item "<period> TNA is open until <close date>" that opens My MDP.

#### Scenario: Reminder
- **WHEN** an eligible employee with no submitted 2026-2027 MDP opens the Learn Dashboard during the cycle
- **THEN** it shows "2026-2027 TNA is open until 18-Nov-2026" linking to My MDP

#### Scenario: Done
- **WHEN** the employee has submitted their MDP
- **THEN** the reminder is not shown

### Requirement: Who can fill an MDP
Only employees eligible for the open cycle (its businesses and levels) SHALL fill an MDP. The checks SHALL apply in this order: an employee outside the cycle's businesses is not part of the cycle; otherwise an employee whose designation has no level SHALL, whatever the cycle's level limit, see the form blocked with a message naming their designation and saying HR has been told (it appears in the cycle pre-check); otherwise an employee outside the cycle's levels is not part of the cycle. An employee with no cluster SHALL get Common Training only, with a note that Functional training isn't offered because their department has no cluster.

#### Scenario: Not eligible
- **WHEN** a Top employee opens My MDP for a cycle limited to Mid and Junior
- **THEN** the page says they are not part of this cycle, and no MDP can be started

#### Scenario: Unmapped designation
- **WHEN** an Operator opens My MDP
- **THEN** the form is not shown; the message says "Operator" has no level yet and HR has been told

#### Scenario: Outside the businesses
- **WHEN** an Operator in Foods opens My MDP for a cycle limited to Beverages
- **THEN** the page says they are not part of this cycle

#### Scenario: Unmapped in a level-limited cycle
- **WHEN** an Operator opens My MDP for a cycle limited to Mid and Junior
- **THEN** they see the unmapped-designation message, not "not part of this cycle"

#### Scenario: No cluster
- **WHEN** an employee has a level but no cluster
- **THEN** the Functional section is not shown, a note explains why, and the Functional minimum doesn't apply to them

### Requirement: Employee details
The MDP SHALL show the cycle's appraisal period and the employee's name, staff ID, designation, department, business and location from the employee master, read-only, with their Level and Cluster as badges. It SHALL ask for the employee's official email, mobile number and qualification, pre-filled from the employee master when it has them and editable while the MDP is Draft. Date of birth, joining date, current position and present-job start date SHALL NOT be shown until the employee master has them.

#### Scenario: Details
- **WHEN** an Executive in Sales opens their MDP
- **THEN** it shows the period 2026-2027 and their details read-only with a "Junior" level badge and their cluster badge

#### Scenario: Contact details
- **WHEN** the employee enters their official email, mobile and qualification and saves the draft
- **THEN** the values are kept on the MDP

### Requirement: Supervisor
The MDP SHALL show the supervisor from the employee master (staff ID, name, designation, department) read-only. When the master has no valid supervisor for the employee (none, the employee themselves, or someone not in the employee master), the employee SHALL enter a supervisor's staff ID; it SHALL be an existing employee other than themselves, and the MDP SHALL be marked "Manual supervisor" for HR to verify.

#### Scenario: From the master
- **WHEN** an employee with a supervisor in the master opens their MDP
- **THEN** the supervisor block is filled in and can't be changed

#### Scenario: Manual supervisor
- **WHEN** Mahbub Alam (E1041), who has no supervisor in the master, enters E1042
- **THEN** Shahnaz Parvin's details are shown with "Manual supervisor"

#### Scenario: Invalid supervisor
- **WHEN** the employee enters an unknown staff ID or their own
- **THEN** it is refused with "Enter a valid supervisor" or "You can't be your own supervisor"

### Requirement: Training history
The MDP SHALL show the employee's trainings completed in the last five years, newest first, each with title, training type (In-house or External), competency type and date completed, and a certificate download when one was issued. The first five SHALL be shown, with "Show all" for the rest. An instructor-led training run as Public SHALL count as External; an e-learning course SHALL take its course's In-house or External. The competency type SHALL be the category of the folder the training sits in.

#### Scenario: History
- **WHEN** an employee completed "Presentation Skills" on 12 March 2025
- **THEN** the history shows it with type, competency "Soft Skills" and done date 12-Mar-2025

#### Scenario: No history
- **WHEN** the employee has completed nothing in five years
- **THEN** the history says so

### Requirement: Choose trainings by category
The MDP SHALL have a section for each of Soft Skills, IT Skills, Physio and Functional (Functional only for an employee with a cluster). Each section SHALL show a counter of chosen against the cycle's limits (for example "1 of 2"), the chosen trainings with a remove action, and a dropdown to add one. The dropdown SHALL list the cycle's offerings in that category open to the employee's level (and, for Functional, their cluster), each course once, by title. A course already chosen in this or any other section SHALL NOT be listed. A course the employee completed in the last five years SHALL be listed but not selectable ("Completed on <date>"). The dropdown SHALL be searchable by title and SHALL be hidden once the category's maximum is reached.

#### Scenario: Filtered list
- **WHEN** a Junior employee opens the Soft Skills dropdown
- **THEN** it lists only Soft Skills offerings open to Junior, such as "Professional Etiquettes", and not "High Impact Leadership Programme"

#### Scenario: Functional by cluster
- **WHEN** a Junior employee in the Sales cluster opens the Functional dropdown
- **THEN** it lists only Sales Functional offerings open to Junior

#### Scenario: Same course in two categories
- **WHEN** a Junior employee in the Sales cluster has chosen "Customer Service Excellence" under Soft Skills and opens the Functional dropdown
- **THEN** "Customer Service Excellence" is not in the Functional dropdown

#### Scenario: Search
- **WHEN** a Mid employee types "lead" in the Soft Skills dropdown
- **THEN** only the Soft Skills titles containing "lead" that they can choose are listed

#### Scenario: Completed course
- **WHEN** the employee completed "Presentation Skills" on 12 March 2025
- **THEN** it is listed as "Completed on 12-Mar-2025" and can't be chosen

#### Scenario: Maximum reached
- **WHEN** an employee has chosen 2 IT Skills trainings with a maximum of 2
- **THEN** the counter shows "2 of 2" and the IT Skills dropdown is hidden

### Requirement: Additional trainings
The MDP SHALL let the employee add trainings that are not in the list, up to the cycle's Additional maximum, each with a title, In-house or External, and a justification, and remove them.

#### Scenario: Add one
- **WHEN** an employee adds "Power BI for Sales Reporting", External, with a justification
- **THEN** it is listed under Additional and counts toward the Additional limit

### Requirement: Submit checks
Submitting SHALL run these checks and refuse with a message at the place it applies, a count of problems near the actions, and a jump to the first problem:
- **V1:** the cycle is open: "MDP submission is closed for <period>";
- **V2:** one MDP per employee per cycle;
- **V3:** each category within its limits: "Select at least 1 Soft Skills training" / "Select up to 2 Soft Skills trainings"; the Functional minimum doesn't apply to an employee with no cluster;
- **V4:** every chosen training is still an offering of this cycle open to the employee's level and cluster, and its course wasn't completed by them in the last five years ("Completed on <date>");
- **V5:** no course chosen twice across categories: "Already selected under Soft Skills";
- **V6:** each Additional training has a title of at least 5 characters that isn't "NO", "N/A" or "None", and a justification;
- **V7:** a valid supervisor is known (from the master, or entered by hand) and isn't the employee;
- **Contact:** a valid official email ("Enter a valid email") and mobile number ("Enter a valid mobile number").

A category's minimum SHALL count as at most the number of courses the employee can still choose in it (open to them, not completed in the last five years, not already chosen); the section SHALL then say "No more <category> training is open to you this cycle". Saving a draft SHALL NOT require V3, V6, V7 or Contact to pass. Submitting by the signed-in person SHALL stand as their acknowledgement; there SHALL be no signature upload.

#### Scenario: Below a minimum
- **WHEN** an employee submits with no Physio training and a Physio minimum of 1
- **THEN** submitting is refused with "Select at least 1 Physio training" at the Physio section

#### Scenario: Weak Additional entry
- **WHEN** an Additional training's title is "N/A"
- **THEN** submitting is refused at that row

#### Scenario: Minimum that can't be met
- **WHEN** Physio requires 1 and the employee completed all four Physio courses in the last five years
- **THEN** the Physio section says no more Physio training is open to them, and submitting is not refused for Physio

#### Scenario: Completed course in a draft
- **WHEN** a draft holds a course the employee has since completed
- **THEN** submitting is refused at that line with "Completed on <date>"

#### Scenario: Draft saves incomplete
- **WHEN** an employee saves a draft with only one Soft Skills training chosen
- **THEN** the draft is saved

### Requirement: MDP status and actions
An MDP SHALL be **Draft** until submitted, then **Pending Supervisor** with the date submitted. The employee SHALL save a draft, submit, and clear all choices (confirmed in place) while it is Draft. While it is Pending Supervisor the MDP SHALL be read-only with **Edit** and **Withdraw**; either SHALL be confirmed in place and SHALL take it back to Draft, so it must be submitted again. All changes SHALL be refused while the cycle is not open. Withdraw and Clear all SHALL be placed apart from Save and Submit.

#### Scenario: Submit
- **WHEN** an employee submits a valid MDP
- **THEN** it shows Pending Supervisor with today's date and is read-only

#### Scenario: Edit after submitting
- **WHEN** an employee clicks Edit on a Pending Supervisor MDP and confirms
- **THEN** it is Draft again and editable, and leaves the demand until submitted again

#### Scenario: Close date passed
- **WHEN** the cycle's close date has passed
- **THEN** the MDP is read-only with no actions

### Requirement: MDP lines and snapshot
Each chosen offering SHALL be one line of the MDP holding its category and course, and each Additional training SHALL be one line holding its title, In-house or External and justification. Every line SHALL record its source (Self in this release) and its line status (Proposed in this release). On submit the MDP SHALL record the employee's designation, level, department, cluster, business, location, official email, mobile, qualification and supervisor (with whether it was entered by hand), and who submitted it and when. Later changes to the employee master, levels or clusters SHALL NOT change a submitted MDP; the record SHALL be refreshed only when it is submitted again. The record SHALL NOT change anyone's live level or cluster.

#### Scenario: Snapshot
- **WHEN** an employee's designation changes after they submitted
- **THEN** their submitted MDP still shows the designation and level they had at submit

#### Scenario: Line source and status
- **WHEN** an employee submits three trainings
- **THEN** each is a line with source Self and status Proposed

### Requirement: Business and location
Every employee in the employee master SHALL have a business and a location. In the sample master, the department heads and the Finance, HR, IT and L&D staff SHALL be in business Corporate at Head Office; Sales and Factory staff SHALL be spread over two businesses and over two locations each (two plants for Factory, two regions for Sales). Employee IDs, names and every other field SHALL stay as they are.

#### Scenario: Everyone placed
- **WHEN** the employee master is loaded
- **THEN** every employee has a business and a location from the sample lists

### Requirement: Sample MDPs
On first load, and after the dev simulator's reset, the open sample cycle SHALL have sample MDPs for employees with a level and a supervisor in the master (32 people): between 18 and 24 submitted, between 3 and 8 in Draft, the rest not started. Employees with no supervisor in the master (the department heads) SHALL have no sample MDP. Each SHALL choose within the cycle's limits from the offerings open to that employee, never a course they completed in the last five years, with a few popular courses chosen more often, and at least 3 submitted MDPs SHALL include an Additional training. Every submitted sample MDP SHALL pass the submit checks. The sample SHALL be the same every time. The dev simulator's Person list SHALL offer every employee, so people with no supervisor or no level can be tried.

#### Scenario: Sample demand
- **WHEN** the app is opened for the first time
- **THEN** My MDP shows a submitted, draft or not-started MDP depending on the acting person, and Training Needs Demand has data

#### Scenario: Try any person
- **WHEN** the tester picks a department head in the dev simulator
- **THEN** My MDP asks them to enter a supervisor
