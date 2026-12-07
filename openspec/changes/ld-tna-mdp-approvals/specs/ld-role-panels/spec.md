## MODIFIED Requirements

### Requirement: Grouped L&D menu by role
The L&D sidebar group SHALL show its links under three labelled panels:
- **Learn:** Dashboard, My MDP, Team MDPs (only for supervisors and heads with MDPs escalated to them), Courses & Trainings, Exams, Schedule, Achievements, Library, My Requests.
- **Teach:** My Teaching, Teaching Analytics, Course Builder.
- **Manage:** Overview, Manage Courses & Trainings, Course Builder, Invitations, Certificates, Library, TNA Cycles, Training Needs, Learners, Participants, Responses, Engagement.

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
- **THEN** the L&D group shows the Learn and Manage panels, with TNA Cycles just before Training Needs

#### Scenario: Supervisor menu
- **WHEN** the acting person supervises at least one employee
- **THEN** Team MDPs appears just after My MDP; for anyone else it is not shown
