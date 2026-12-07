## Purpose

Who sees and does what in the TNA (doc §9), at demo depth: a Super Admin with the audit log and role management, HR admins limited to businesses, heads with a department view, and supervisors' and heads' exports.

## ADDED Requirements

### Requirement: Audit log
The Super Admin SHALL have an **Audit log** view in Training Needs Analysis' Master data. It SHALL list every MDP's history entries across all cycles, newest first, 50 at a time: when, who, role, action, comment, employee and cycle. It SHALL filter by cycle, role, actor, action text and a date range. It SHALL export the filtered entries as CSV. Nobody else SHALL see it.

#### Scenario: Find a decision
- **WHEN** the Super Admin filters the role HR and the action "approved"
- **THEN** only HR approvals are listed, newest first, with who and when

#### Scenario: Not for HR
- **WHEN** the L&D Admin opens Training Needs Analysis
- **THEN** there is no Audit log view

### Requirement: Roles
The Super Admin SHALL have a **Roles** view. It SHALL list the HR admins (people who may act as L&D Admin), each with a business scope: all businesses, or chosen ones. It SHALL let the Super Admin add an employee as HR admin, change their scope, and remove them; adding and removing SHALL be confirmed in place. Heads of department and supervisors SHALL be listed read-only, as they follow the reporting lines. Assignments SHALL be kept across reloads.

#### Scenario: Scope an HR admin
- **WHEN** the Super Admin sets Nasreen's scope to Foods
- **THEN** Roles shows Nasreen with "Foods", and acting as Nasreen in L&D Admin is limited to Foods

### Requirement: HR admin business scope
When the acting L&D Admin has a business scope, Training Needs Analysis SHALL show only employees and MDPs in those businesses. This applies to: the MDPs view and its count, HR review, the Dashboard, Demand and its Report, Plan's pools and batches' people, Delivery, and the exports. A "Scope: <businesses>" chip SHALL show in the header. Master data (levels, clusters, catalogue) and cycle setup SHALL stay group-wide. An admin without a recorded scope SHALL see all businesses.

#### Scenario: Scoped list
- **WHEN** an HR admin scoped to Foods opens the MDPs view
- **THEN** only Foods employees are listed, the count says so, and Export-1 holds only them

### Requirement: HOD department view
A head of department (the top of a reporting line) SHALL have a **Department** view in Team MDPs. It SHALL list every MDP of people under them in the reporting line for the chosen cycle, read-only, with the status filter. It SHALL offer **Export** as CSV in the Export-2 shape.

#### Scenario: Department
- **WHEN** the Sales head opens Team MDPs › Department
- **THEN** every Sales MDP under them is listed with its status, and Export downloads their lines

### Requirement: Team export
Team MDPs' team list SHALL offer **Export**: the supervisor's team's MDP lines for the chosen cycle, as CSV in the Export-2 shape.

#### Scenario: Team export
- **WHEN** a supervisor with 4 team MDPs presses Export
- **THEN** a CSV with their 4 employees' lines downloads
