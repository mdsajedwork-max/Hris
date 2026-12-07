# ld-role-panels Specification

## Purpose
Splits the Learning & Development menu into three role panels (Learn, Teach, Manage), controls which role can open which L&D page, and gives the acting user a person identity so learner and trainer screens show that person's own data.

## Requirements

### Requirement: Grouped L&D menu by role
The L&D sidebar group SHALL show its links under three labelled panels:
- **Learn:** Dashboard, My Courses, Exams, Schedule, Achievements, Library, My Requests.
- **Teach:** My Teaching, Teaching Analytics, Course Builder.
- **Manage:** Overview, Trainings, Course Builder, Invitations, Certificates, Library, Training Needs, Participants, Responses, Engagement.

Which panels appear depends on the role:
- Employee: Learn only.
- Trainer: Learn and Teach.
- L&D Admin: Learn and Manage.

#### Scenario: Employee menu
- **WHEN** the dev simulator acts as Employee
- **THEN** the L&D group shows only the Learn panel links

#### Scenario: Trainer menu
- **WHEN** the dev simulator acts as Trainer
- **THEN** the L&D group shows the Learn and Teach panels and no Manage links

#### Scenario: Admin menu
- **WHEN** the dev simulator acts as L&D Admin
- **THEN** the L&D group shows the Learn and Manage panels

### Requirement: Page access by role
Access to L&D pages SHALL be:
- Learn pages: every role.
- Teach pages: Trainer and L&D Admin.
- Manage pages: L&D Admin and Trainer, as before this change.

Opening a page the role cannot use SHALL show an access message with a link to the Learn dashboard instead of the page.

#### Scenario: Employee opens a Manage page
- **WHEN** the dev simulator acts as Employee and the user opens `/learning-development/overview`
- **THEN** an access message is shown with a link to the Learn dashboard

#### Scenario: Employee opens Learn
- **WHEN** the dev simulator acts as Employee and the user opens `/learning-development/learn`
- **THEN** the learner dashboard is shown

### Requirement: Acting person
The dev simulator SHALL let the user choose the person they act as, next to the role. The choices depend on the role:
- Employee: people enrolled in at least one live training.
- Trainer: internal trainers of at least one training.
- L&D Admin: every employee.

The choice SHALL be saved across reloads. When the role changes, it SHALL reset to a default person for that role. Every Learn and Teach page SHALL show the acting person's name and data.

#### Scenario: Switch person
- **WHEN** the user acts as Employee and picks a different person
- **THEN** the Learn pages show that person's courses and progress

#### Scenario: Role change resets person
- **WHEN** the user switches the role from Employee to Trainer
- **THEN** the acting person becomes an internal trainer who has at least one training
