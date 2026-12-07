## MODIFIED Requirements

### Requirement: My MDP page
The L&D Learn menu SHALL have a **My MDP** item just after Dashboard. The page SHALL show the acting person's MDPs, one per cycle, as cards each with the period, status, number of trainings chosen and the date submitted, and an attention panel saying what to do next. Opening a card SHALL open the MDP, where its actions are (Edit, Withdraw, Print). When a cycle is open for the person and they have no MDP in it, the page SHALL offer **Start MDP**; when they have one, the page SHALL open it instead of making a second (one MDP per employee per cycle).

#### Scenario: Open cycle, nothing started
- **WHEN** an employee opens My MDP while 2026-2027 is open until 18 November
- **THEN** the panel says "2026-2027 is open until 18-Nov-2026" and Start MDP is offered

#### Scenario: Only one per cycle
- **WHEN** an employee who already has a 2026-2027 MDP clicks Start MDP
- **THEN** their existing MDP opens

#### Scenario: No cycle
- **WHEN** no cycle is Published
- **THEN** the page says no TNA cycle is open and lists any earlier MDPs read-only

### Requirement: Employee details
The MDP SHALL show the cycle's appraisal period and, read-only from the employee master:
- the employee's name, staff ID and designation;
- department, business and location;
- date of birth, joining date, current position and present-job start date;
- their Level and Cluster as badges.

It SHALL ask for the employee's official email and mobile number, pre-filled from the employee master and editable while the MDP is Draft or Returned, and their qualification as free text.

#### Scenario: Details
- **WHEN** an Executive in Sales opens their MDP
- **THEN** it shows the period 2026-2027 and their details, including date of birth, joining date, current position and present-job start date, read-only, with a "Junior" level badge and their cluster badge

#### Scenario: Contact details
- **WHEN** the employee opens a new MDP
- **THEN** their official email and mobile are filled in from the master, and any change they save is kept on the MDP

### Requirement: Supervisor
The MDP SHALL show the supervisor from the employee master (staff ID, name, designation, department, official email and mobile) read-only. When the master has no valid supervisor for the employee (none, the employee themselves, or someone not in the employee master), the employee SHALL enter a supervisor's staff ID. It SHALL be an existing employee other than themselves, their details SHALL be shown the same way, and the MDP SHALL be marked "Manual supervisor" for HR to verify.

#### Scenario: From the master
- **WHEN** an employee with a supervisor in the master opens their MDP
- **THEN** the supervisor block is filled in, including their email and mobile, and can't be changed

#### Scenario: Manual supervisor
- **WHEN** Mahbub Alam (E1041), who has no supervisor in the master, enters E1042
- **THEN** Shahnaz Parvin's details are shown with "Manual supervisor"

#### Scenario: Invalid supervisor
- **WHEN** the employee enters an unknown staff ID or their own
- **THEN** it is refused with "Enter a valid supervisor" or "You can't be your own supervisor"

### Requirement: Submit checks
Submitting SHALL run these checks. A failure SHALL be refused with a message at the place it applies, a count of problems near the actions, and a jump to the first problem.
- **V1:** the cycle is open: "MDP submission is closed for <period>".
- **V2:** one MDP per employee per cycle.
- **V3:** each category within its limits: "Select at least 1 Soft Skills training" / "Select up to 2 Soft Skills trainings". The Functional minimum doesn't apply to an employee with no cluster.
- **V4:** every chosen training is still an offering of this cycle open to the employee's level and cluster, and its course wasn't completed by them in the last five years ("Completed on <date>").
- **V5:** no course chosen twice across categories: "Already selected under Soft Skills".
- **V6:** each Additional training has a title of at least 5 characters that isn't "NO", "N/A" or "None", and a justification.
- **V7:** a valid supervisor is known (from the master, or entered by hand) and isn't the employee.
- **V8:** the employee has ticked "I confirm this MDP is correct and complete": "Confirm the MDP before you submit".
- **Contact:** a valid official email ("Enter a valid email") and mobile number ("Enter a valid mobile number").
- **Eligibility:** the cycle covers the employee (they have a level, and the cycle's businesses and levels include them): "This cycle is not open to you". The store SHALL refuse it, not only the page.

A category's minimum SHALL count as at most the number of courses the employee can still choose in it (open to them, not completed in the last five years, not already chosen). The section SHALL then say "No more <category> training is open to you this cycle".

Saving a draft SHALL NOT require V3, V6, V7, V8 or Contact to pass. The confirmation SHALL be the signed-in person's digital acknowledgment, recorded with their name and the time; there SHALL be no signature upload.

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

#### Scenario: Not confirmed
- **WHEN** an employee submits a valid MDP without ticking the confirmation
- **THEN** submitting is refused with "Confirm the MDP before you submit" next to the box

#### Scenario: Not covered
- **WHEN** an MDP is started or submitted for an employee whose designation has no level
- **THEN** it is refused with "This cycle is not open to you"

### Requirement: MDP status and actions
An MDP SHALL go through these statuses:
- **Draft** until submitted;
- **Pending Supervisor**, with the date submitted;
- **Pending HR**, once the supervisor sends it;
- **Approved**, once HR approves it;
- **Returned**, when a supervisor or HR returns it with a comment.

Editing SHALL work as follows:
- While it is Draft or Returned, the employee SHALL save a draft, submit, and clear all choices (confirmed in place).
- Submitting a Returned MDP SHALL make it Pending Supervisor again, with every line not added by the supervisor back to Proposed.
- While it is Pending Supervisor, the MDP SHALL be read-only with **Edit** and **Withdraw**. Either SHALL be confirmed in place, SHALL take it back to Draft so it must be submitted again, and SHALL be recorded in the MDP's log.
- From Pending HR onward, the employee SHALL NOT change it.
- Employee changes SHALL be refused while the cycle is not open.

A Returned MDP SHALL show the comment, and each line SHALL show its status and any reason. An Approved MDP SHALL offer **Print**. Withdraw and Clear all SHALL be placed apart from Save and Submit.

#### Scenario: Submit
- **WHEN** an employee submits a valid MDP
- **THEN** it shows Pending Supervisor with today's date and is read-only

#### Scenario: Edit after submitting
- **WHEN** an employee clicks Edit on a Pending Supervisor MDP and confirms
- **THEN** it is Draft again and editable, leaves the demand until submitted again, and its log shows "Taken back to edit"

#### Scenario: Returned
- **WHEN** the supervisor returns the MDP with "Add one IT course"
- **THEN** My MDP shows Returned with the comment, the employee can change it, and submitting sends it back to Pending Supervisor

#### Scenario: Locked
- **WHEN** the MDP is Pending HR or Approved
- **THEN** the employee sees it read-only with each line's status

#### Scenario: Close date passed
- **WHEN** the cycle's close date has passed
- **THEN** the employee sees the MDP read-only with no actions

### Requirement: MDP lines and snapshot
Each chosen offering SHALL be one line of the MDP holding its category and course. Each Additional training SHALL be one line holding its title, In-house or External, and justification.

Every line SHALL record:
- its source: Self; Supervisor for lines a supervisor added, replaced or nominated; HR for an MDP HR added on behalf;
- its status: Proposed, Supervisor Approved, Rejected, HR Approved, Deferred, Scheduled when placed in a batch, Enrolled once in a published training, Completed once its person completes that training, or No-show when the training ended without them completing;
- any reason.

On submit the MDP SHALL record:
- the employee's name, designation, level, department, cluster, business and location;
- date of birth, joining date, current position and present-job start date;
- official email, mobile and qualification;
- the supervisor (with whether it was entered by hand) and the supervisor's official email and mobile;
- the employee's acknowledgment (who and when), and who submitted it and when.

Later changes to the employee master, levels or clusters SHALL NOT change a submitted MDP; the record SHALL be refreshed only when it is submitted again. The record SHALL NOT change anyone's live level or cluster.

#### Scenario: Snapshot
- **WHEN** an employee's designation changes after they submitted
- **THEN** their submitted MDP still shows the designation and level they had at submit

#### Scenario: Line source and status
- **WHEN** an employee submits three trainings
- **THEN** each is a line with source Self and status Proposed

#### Scenario: Supervisor line
- **WHEN** the supervisor adds a course
- **THEN** it is a line with source Supervisor and status Supervisor Approved

#### Scenario: HR line
- **WHEN** HR adds an MDP on behalf of an employee
- **THEN** its lines have source HR and status Proposed

#### Scenario: Scheduled and enrolled
- **WHEN** HR places a line in a batch, and later publishes the batch's training with that person in it
- **THEN** the line shows Scheduled, then Enrolled, in My MDP

#### Scenario: Completed
- **WHEN** the person completes the batch's training
- **THEN** the line shows Completed in My MDP

#### Scenario: Acknowledgment recorded
- **WHEN** an employee confirms and submits their MDP
- **THEN** the MDP records their name and the time as its acknowledgment
