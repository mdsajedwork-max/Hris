# appraisal-navigation Specification

## Purpose
TBD - created by archiving change appraisal-shell-and-my-appraisal. Update Purpose after archive.

## Requirements

### Requirement: Appraisal sidebar group

The sidebar SHALL show an expandable "Appraisal" group with the submenus "My Appraisal", "Team Appraisals" and "Appraisal Admin". "My Appraisal" SHALL always be shown. "Team Appraisals" SHALL be shown only when the current user has direct reports. "Appraisal Admin" SHALL be shown only when the current user has the HR role. The group SHALL auto-expand and highlight when any appraisal page is active, and SHALL follow the existing sidebar search and collapsed behavior.

#### Scenario: User with all roles
- **WHEN** the current user has direct reports and the HR role
- **THEN** all three submenus are listed under Appraisal

#### Scenario: Employee only
- **WHEN** the current user has no direct reports and no HR role
- **THEN** only "My Appraisal" is listed

#### Scenario: Active route
- **WHEN** the user is on `/appraisal/me`
- **THEN** the Appraisal group is expanded and "My Appraisal" is highlighted

### Requirement: My Performance group removed

The sidebar SHALL NOT show the "My Performance" group under Self Service.

#### Scenario: Self Service contents
- **WHEN** the user expands Self Service
- **THEN** no "My Performance" entry is shown

### Requirement: Appraisal routes

`/appraisal` SHALL redirect to `/appraisal/me`. `/appraisal/team` and `/appraisal/admin` SHALL exist and show a placeholder until their changes are delivered.

#### Scenario: Base route
- **WHEN** the user opens `/appraisal`
- **THEN** they land on `/appraisal/me`

### Requirement: Stage tracker

Every appraisal page SHALL show the cycle name and a tracker of the 8 stages (Setup, Topic Review, Self-Rating, Supervisor Rating, Calculation, Result Published, Dispute Window, Closed), marking completed, current and upcoming stages, with the current stage's end date.

#### Scenario: Current stage shown
- **WHEN** the cycle is in Self-Rating
- **THEN** Setup and Topic Review show as completed, Self-Rating as current with its due date, and later stages as upcoming

### Requirement: Demo stage switcher

Appraisal pages SHALL offer a clearly labeled demo control that sets the shared cycle stage, so every role's view can be tested without real dates. Changing the stage SHALL update all appraisal views immediately.

#### Scenario: Jump stage
- **WHEN** the user selects "Result Published" in the demo switcher
- **THEN** the tracker and My Appraisal reflect the Result Published stage
