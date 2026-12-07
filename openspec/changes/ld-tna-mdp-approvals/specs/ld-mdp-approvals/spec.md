## Purpose

Lets supervisors decide each training on their team's MDPs, escalates MDPs left waiting to the head of department, and lets HR consolidate, approve and lock them, with every decision recorded and an approved MDP printable.

## ADDED Requirements

### Requirement: Team MDPs
The Learn panel SHALL have a **Team MDPs** item, shown only when the acting person is the supervisor of at least one employee (their master supervisor, or the supervisor entered by hand on a submitted MDP), or has MDPs escalated to them. The page SHALL list the MDPs waiting for them in the published cycle: those in Pending Supervisor where they are the supervisor, and those escalated to them as HOD, each with the employee, the number of trainings, the date submitted and how long it has waited. The page SHALL also list their team's other MDPs, filterable by status (Pending Supervisor, Returned, Pending HR, Approved), plus direct reports with no MDP. Anyone else opening the page SHALL be told they have no team MDPs.

#### Scenario: Supervisor's list
- **WHEN** a Manager whose reports submitted 4 MDPs opens Team MDPs
- **THEN** the 4 are listed as waiting, oldest first, with the days each has waited

#### Scenario: Not a supervisor
- **WHEN** an Executive with no reports is the acting person
- **THEN** Team MDPs is not in their menu, and opening its address says they have no team MDPs

### Requirement: Review a team MDP
Opening a waiting MDP SHALL show the employee's details as recorded on submit, their five-year history, and each training with its category and source. For each Proposed line the supervisor SHALL be able to:
- **Approve:** the line becomes Supervisor Approved;
- **Reject:** a reason is required, and the line becomes Rejected;
- **Replace:** with a course from the employee's eligible list for that category. The old line becomes Rejected with the reason "Replaced by <title>", and the new line has source Supervisor and status Supervisor Approved.

The supervisor SHALL be able to **Add** an eligible course the employee doesn't have, within the category's maximum counting lines that are not Rejected; it has source Supervisor and status Supervisor Approved. The supervisor SHALL be able to **Return** the whole MDP with a required comment, making it Returned. **Send to HR** SHALL be possible once no line is Proposed, and SHALL make the MDP Pending HR. Each decision SHALL be undoable until the MDP is sent or returned.

#### Scenario: Reject needs a reason
- **WHEN** the supervisor rejects a line without a reason
- **THEN** it is refused with "Give a reason"

#### Scenario: Replace
- **WHEN** the supervisor replaces "Presentation Skills" with "Professional Etiquettes"
- **THEN** "Presentation Skills" shows Rejected with "Replaced by Professional Etiquettes", and "Professional Etiquettes" is a Supervisor line marked Supervisor Approved

#### Scenario: Send needs every line decided
- **WHEN** one line is still Proposed
- **THEN** Send to HR is not available, and the page says how many are left

#### Scenario: Return
- **WHEN** the supervisor returns the MDP with "Add one IT course"
- **THEN** the MDP is Returned, and the employee sees the comment

### Requirement: Bulk approve
On the Team MDPs list the supervisor SHALL be able to tick waiting MDPs and **Approve and send**, which approves every Proposed line on them and sends each to HR, after confirming in place.

#### Scenario: Bulk
- **WHEN** the supervisor ticks 3 waiting MDPs and confirms Approve and send
- **THEN** all 3 are Pending HR with every line Supervisor Approved

### Requirement: Nominate
A supervisor SHALL be able to start an MDP for a direct report who has no MDP in the open cycle, choose trainings with the same lists and limits the employee would see, and send it. It SHALL go straight to Pending HR, with source Supervisor and status Supervisor Approved on every line, and record that the supervisor nominated it. The employee SHALL see it in My MDP, read-only.

#### Scenario: Nominate
- **WHEN** a Manager nominates a report with no MDP and sends it
- **THEN** it is Pending HR, shows "Nominated by <manager>", and the report sees it in My MDP

### Requirement: Reminder and escalation
The waiting time of a Pending Supervisor MDP SHALL count working days from the date submitted. From 3 working days the supervisor SHALL see a reminder on Team MDPs and on the Learn dashboard. From 5 working days the MDP SHALL show **Escalated**, and the head of department SHALL see it in their Team MDPs and be able to act on it as the supervisor would; their actions SHALL be recorded with the role HOD. The head of department SHALL be the top of the employee's reporting line (following supervisors until one has none). When that is the supervisor themselves, the escalated MDP SHALL appear in HR's review queue instead, and HR SHALL be able to act on it as the supervisor would.

#### Scenario: Reminder
- **WHEN** an MDP has waited 3 working days
- **THEN** the supervisor's Team MDPs marks it "Reminder: 3 working days" and the Learn dashboard tells them

#### Scenario: Escalated to the head
- **WHEN** a Sales Executive's MDP has waited 5 working days with their Manager
- **THEN** it shows Escalated, and the Sales head sees it in their Team MDPs and can approve it

#### Scenario: Head is the supervisor
- **WHEN** a Manager's MDP, whose supervisor is the department head, waits 5 working days
- **THEN** it appears in HR's review queue as escalated

### Requirement: HR review
Each cycle in TNA Cycles SHALL have an **HR review** view beside its setup, listing the MDPs in Pending HR and the escalated MDPs HR must act on, with employee, department, supervisor and date. Opening an MDP SHALL show the supervisor's decisions and the log. For each Supervisor Approved catalogue line HR SHALL **Approve** it (HR Approved) or **Defer** it with a required reason (Deferred, to be planned in a later cycle). For each Supervisor Approved Additional line HR SHALL:
- **map** it to a catalogue offering of the cycle, open to the employee; it becomes that catalogue line, HR Approved;
- **keep it as a new course**: HR Approved, marked "New course";
- **decline** it with a required reason: Rejected.

HR SHALL **Approve** the MDP once every line that isn't Rejected is HR Approved or Deferred. The MDP becomes Approved and locked, with the approval date. HR SHALL be able to **Return** a Pending HR MDP with a required comment (Returned), and **Unlock** an Approved MDP with a required reason (Returned). Only the L&D Admin SHALL see HR review.

#### Scenario: Approve and lock
- **WHEN** HR approves every line of an MDP and approves it
- **THEN** it is Approved, nobody can edit it, and the employee can print it

#### Scenario: Map an Additional line
- **WHEN** HR maps "Excel dashboards" to the offering "Excel Dashboards & Business Reporting"
- **THEN** the line becomes that IT Skills course, HR Approved, and the log keeps the original title

#### Scenario: Defer
- **WHEN** HR defers a line with "No trainer this cycle"
- **THEN** the line shows Deferred with that reason, and Demand no longer counts it

#### Scenario: Unlock
- **WHEN** HR unlocks an Approved MDP with "Wrong supervisor"
- **THEN** it is Returned with that reason, and the employee can edit and resubmit

### Requirement: Approval log
Every submit, resubmit, nomination, line decision, return, send, escalated action, HR decision, approval and unlock SHALL be recorded on the MDP with the date and time, who acted, their role (Employee, Supervisor, HOD, HR) and any comment or reason. The MDP SHALL show the log, newest first, to the employee, the supervisor and HR.

#### Scenario: Log
- **WHEN** a supervisor rejects a line with "Not needed for your role"
- **THEN** the log shows the date, the supervisor's name, role Supervisor, "Rejected Presentation Skills" and the reason

### Requirement: Printable MDP
An Approved MDP SHALL have a print view, opened by the employee, their supervisor or the L&D Admin. It SHALL hold the employee and supervisor blocks as recorded, the approved trainings grouped by category (HR Approved lines, with Deferred listed separately), and the submit, supervisor and HR approval dates. It SHALL print cleanly on A4 without the app's menus.

#### Scenario: Print
- **WHEN** the employee opens Print on their Approved MDP
- **THEN** a page with their details, supervisor, approved trainings by category and approval dates opens, ready to print
