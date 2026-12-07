# exit-case-registry Specification

## Purpose
Defines the shared list of separation cases that every role screen reads, the role context that decides who sees what, and the sidebar entries with action counts.

## Requirements

### Requirement: Shared case list
The system SHALL keep a list of separation cases that all role screens read and change through the same lifecycle actions. The employee's own request SHALL be one case in this list.

#### Scenario: Employee case visible to others
- **WHEN** the employee submits a resignation
- **THEN** the case appears in the list and is visible to the roles allowed to see it

### Requirement: Seeded mock cases
Until a backend exists the list SHALL be seeded with mock cases covering each route (Corporate, Factory, Sales) and stages from Routing to Closed, so every role screen has realistic data.

#### Scenario: First load
- **WHEN** the app loads with no saved cases
- **THEN** the seeded cases are present

### Requirement: Role context
The system SHALL hold the current acting role (Employee, Supervisor, HR) and the signed-in person for that role. The dev simulator SHALL be able to switch role. Switching SHALL NOT change case data.

#### Scenario: Switch role
- **WHEN** the simulator switches from Employee to Supervisor
- **THEN** the Team Exits entry is shown and the cases shown follow the Supervisor's visibility

### Requirement: Visibility by role
A Supervisor SHALL see only cases of their own team. HR SHALL see all cases. An employee SHALL see only their own case.

#### Scenario: Supervisor scope
- **WHEN** a Supervisor opens the case list
- **THEN** cases of employees outside their team are not listed

### Requirement: Sidebar entries and badges
Each role screen SHALL be a sub-menu under Off boarding Management. An item SHALL show a count of items awaiting that role's action and be hidden when the acting role cannot use it.

#### Scenario: Badge
- **WHEN** three cases await the Supervisor's action
- **THEN** the Team Exits item shows a badge of 3

### Requirement: Case persistence and migration
Cases SHALL persist locally in a versioned shape; older saved data SHALL be discarded without breaking the page.

#### Scenario: Old data
- **WHEN** saved cases are of an older version
- **THEN** they are discarded and the seed is loaded
