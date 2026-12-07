## MODIFIED Requirements

### Requirement: Team MDPs
The Learn panel SHALL have a **Team MDPs** item, shown only when the acting person is the supervisor of at least one employee (their master supervisor, or the supervisor entered by hand on a submitted MDP), or has MDPs escalated to them. A cycle dropdown SHALL choose the cycle, defaulting to the published cycle, else the latest closed one. The page SHALL list the MDPs waiting for them in that cycle: those in Pending Supervisor where they are the supervisor, and those escalated to them as HOD, each with the employee, the number of trainings, the date submitted and how long it has waited. The page SHALL also list their team's other MDPs, filterable by status (Pending Supervisor, Returned, Pending HR, Approved), plus direct reports with no MDP while the cycle is open. For a closed cycle the team's MDPs SHALL be read-only, and the page's After-training section (sessions, no-shows, reviews due) SHALL keep working. Anyone else opening the page SHALL be told they have no team MDPs.

#### Scenario: Supervisor's list
- **WHEN** a Manager whose reports submitted 4 MDPs opens Team MDPs
- **THEN** the 4 are listed as waiting, oldest first, with the days each has waited

#### Scenario: Not a supervisor
- **WHEN** an Executive with no reports is the acting person
- **THEN** Team MDPs is not in their menu, and opening its address says they have no team MDPs

#### Scenario: After close
- **WHEN** a supervisor opens Team MDPs after the cycle closed
- **THEN** the closed cycle is selected, their team's MDPs are listed read-only, and their after-training items still show

### Requirement: Reminder and escalation
The waiting time of a Pending Supervisor MDP SHALL count working days from the date submitted. From the cycle's reminder days (default 3) the supervisor SHALL see a reminder on Team MDPs and on the Learn dashboard. From the cycle's escalation days (default 5) the MDP SHALL show **Escalated**, and the head of department SHALL see it in their Team MDPs and be able to act on it as the supervisor would; their actions SHALL be recorded with the role HOD. The head of department SHALL be the top of the employee's reporting line (following supervisors until one has none). When that is the supervisor themselves, the escalated MDP SHALL appear in HR's review queue instead, and HR SHALL be able to act on it as the supervisor would.

#### Scenario: Reminder
- **WHEN** an MDP has waited 3 working days
- **THEN** the supervisor's Team MDPs marks it "Reminder: 3 working days" and the Learn dashboard tells them

#### Scenario: Escalated to the head
- **WHEN** a Sales Executive's MDP has waited 5 working days with their Manager
- **THEN** it shows Escalated, and the Sales head sees it in their Team MDPs and can approve it

#### Scenario: Head is the supervisor
- **WHEN** a Manager's MDP, whose supervisor is the department head, waits 5 working days
- **THEN** it appears in HR's review queue as escalated
