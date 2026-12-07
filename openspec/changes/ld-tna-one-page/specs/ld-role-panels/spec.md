## MODIFIED Requirements

### Requirement: Grouped L&D menu by role
The L&D sidebar group SHALL show its links under three labelled panels:
- **Learn:** Dashboard, My MDP, Team MDPs (only for supervisors and heads with MDPs escalated to them), Courses & Trainings, Exams, Schedule, Achievements, Library, My Requests.
- **Teach:** My Teaching, Teaching Analytics, Course Builder.
- **Manage:** Overview, Manage Courses & Trainings, Course Builder, Invitations, Certificates, Library, Training Needs Analysis, Learners, Participants, Responses, Engagement.

Which panels appear depends on the role:
- Employee: Learn only.
- Trainer: Learn and Teach.
- L&D Admin: Learn and Manage.

#### Scenario: Employee menu
- **WHEN** the dev simulator acts as Employee
- **THEN** the L&D group shows only the Learn panel links, including My MDP

#### Scenario: Trainer menu
- **WHEN** the dev simulator acts as Trainer
- **THEN** the L&D group shows the Learn and Teach panels and no Manage links

#### Scenario: Admin menu
- **WHEN** the dev simulator acts as L&D Admin
- **THEN** the L&D group shows the Learn and Manage panels, with one Training Needs Analysis item and no TNA Cycles or Training Needs items

#### Scenario: Supervisor menu
- **WHEN** the acting person supervises at least one employee
- **THEN** Team MDPs appears just after My MDP; for anyone else it is not shown

### Requirement: Page access by role
Access to L&D pages SHALL be:
- Learn pages: every role.
- Teach pages: Trainer and L&D Admin.
- Manage pages: L&D Admin and Trainer, except Learners and Training Needs Analysis, which are L&D Admin only.

Opening a page the role cannot use SHALL show an access message with a link to the Learn dashboard instead of the page.

#### Scenario: Employee opens a Manage page
- **WHEN** the dev simulator acts as Employee and the user opens `/learning-development/overview`
- **THEN** an access message is shown with a link to the Learn dashboard

#### Scenario: Employee opens Learn
- **WHEN** the dev simulator acts as Employee and the user opens `/learning-development/learn`
- **THEN** the learner dashboard is shown

#### Scenario: Trainer opens Training Needs Analysis
- **WHEN** the dev simulator acts as Trainer and the user opens `/learning-development/tna`
- **THEN** an access message is shown with a link to the Learn dashboard
