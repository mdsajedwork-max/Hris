## MODIFIED Requirements

### Requirement: MDP status and actions
An MDP SHALL be **Draft** until submitted, then **Pending Supervisor** with the date submitted, then **Pending HR** once the supervisor sends it, then **Approved** once HR approves it. A supervisor or HR can make it **Returned** with a comment. The employee SHALL save a draft, submit, and clear all choices (confirmed in place) while it is Draft or Returned; submitting a Returned MDP SHALL make it Pending Supervisor again, with every line not added by the supervisor back to Proposed. While it is Pending Supervisor the MDP SHALL be read-only with **Edit** and **Withdraw**; either SHALL be confirmed in place and SHALL take it back to Draft, so it must be submitted again. From Pending HR onward the employee SHALL NOT change it. A Returned MDP SHALL show the comment, and each line SHALL show its status and any reason. An Approved MDP SHALL offer **Print**. Employee changes SHALL be refused while the cycle is not open. Withdraw and Clear all SHALL be placed apart from Save and Submit.

#### Scenario: Submit
- **WHEN** an employee submits a valid MDP
- **THEN** it shows Pending Supervisor with today's date and is read-only

#### Scenario: Edit after submitting
- **WHEN** an employee clicks Edit on a Pending Supervisor MDP and confirms
- **THEN** it is Draft again and editable, and leaves the demand until submitted again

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
Each chosen offering SHALL be one line of the MDP holding its category and course, and each Additional training SHALL be one line holding its title, In-house or External and justification. Every line SHALL record its source (Self, or Supervisor for lines a supervisor added, replaced or nominated) and its status (Proposed, Supervisor Approved, Rejected, HR Approved or Deferred) with any reason. On submit the MDP SHALL record the employee's designation, level, department, cluster, business, location, official email, mobile, qualification and supervisor (with whether it was entered by hand), and who submitted it and when. Later changes to the employee master, levels or clusters SHALL NOT change a submitted MDP; the record SHALL be refreshed only when it is submitted again. The record SHALL NOT change anyone's live level or cluster.

#### Scenario: Snapshot
- **WHEN** an employee's designation changes after they submitted
- **THEN** their submitted MDP still shows the designation and level they had at submit

#### Scenario: Line source and status
- **WHEN** an employee submits three trainings
- **THEN** each is a line with source Self and status Proposed

#### Scenario: Supervisor line
- **WHEN** the supervisor adds a course
- **THEN** it is a line with source Supervisor and status Supervisor Approved

### Requirement: Sample MDPs
On first load, and after the dev simulator's reset, the open sample cycle SHALL have sample MDPs for employees with a level and a supervisor in the master (32 people): between 18 and 24 submitted (any status past Draft), between 3 and 8 in Draft, the rest not started. Of the submitted ones, at least 3 SHALL be in Pending HR with the supervisor's decisions, at least 2 Approved, at least 1 Returned with a comment, and at least 2 still in Pending Supervisor past 3 working days and at least 1 past 5 working days. Each SHALL carry the log entries for how it got there. Employees with no supervisor in the master (the department heads) SHALL have no sample MDP. Each SHALL choose within the cycle's limits from the offerings open to that employee, never a course they completed in the last five years, with a few popular courses chosen more often, and at least 3 submitted MDPs SHALL include an Additional training. Every submitted sample MDP SHALL pass the submit checks. The sample SHALL be the same every time. The dev simulator's Person list SHALL offer every employee, so people with no supervisor or no level can be tried.

#### Scenario: Sample demand
- **WHEN** the app is opened for the first time
- **THEN** My MDP shows an MDP at some stage, or none, depending on the acting person, and Training Needs Demand has data

#### Scenario: Every stage
- **WHEN** the tester acts as a Manager, a department head, or the L&D Admin
- **THEN** Team MDPs or HR review has MDPs waiting, including a reminder and an escalated one

#### Scenario: Try any person
- **WHEN** the tester picks a department head in the dev simulator
- **THEN** My MDP asks them to enter a supervisor
