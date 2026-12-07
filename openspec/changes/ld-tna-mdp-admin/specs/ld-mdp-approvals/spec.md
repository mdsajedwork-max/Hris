## MODIFIED Requirements

### Requirement: HR review
Each cycle in TNA Cycles SHALL have an **HR review** view beside its setup, listing the MDPs in Pending HR and the escalated MDPs HR must act on, and, once the cycle is Closed, every MDP still in Pending Supervisor, which HR decides on behalf of the supervisor (role HR), with employee, department, supervisor and date. Opening an MDP SHALL show the supervisor's decisions and the log. For each Supervisor Approved catalogue line HR SHALL **Approve** it (HR Approved) or **Defer** it with a required reason (Deferred, to be planned in a later cycle). For each Supervisor Approved Additional line HR SHALL:
- **map** it to a catalogue offering of the cycle, open to the employee; it becomes that catalogue line, HR Approved;
- **keep it as a new course**: HR Approved, marked "New course";
- **decline** it with a required reason: Rejected.

HR SHALL **Approve** the MDP once every line that isn't Rejected is HR Approved or Deferred. The MDP becomes Approved and locked, with the approval date. HR SHALL be able to **Return** a Pending HR MDP with a required comment (Returned), and **Unlock** an Approved MDP with a required reason (Returned); neither SHALL be offered once the cycle is Closed, since nobody could then change the MDP. Only the L&D Admin SHALL see HR review.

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

#### Scenario: After close
- **WHEN** the cycle is Closed with an MDP still in Pending Supervisor
- **THEN** HR review lists it, HR decides its trainings and sends it on as the supervisor would, and Return is not offered
