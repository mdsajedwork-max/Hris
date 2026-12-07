# sidebar-corner-radius Specification

## Purpose
Defines corner radius styling standards for all Left Sidebar navigation items, enforcing a clean 8px curvature for active and hover pills across all hierarchy tiers.

## Requirements

### Requirement: Top-level navigation items SHALL use 8px corner radius

Top-level menu elements, including the Dashboard link and the Self Service accordion trigger button, MUST render with an 8px (`rounded-lg`) border radius for both active and hover background fills.

#### Scenario: Active dashboard link styling
- **WHEN** the user visits the root path `/`
- **THEN** the Dashboard navigation pill renders with `rounded-lg` (8px border radius) around its active background fill.

#### Scenario: Self Service accordion trigger styling
- **WHEN** Self Service or any of its child routes is active
- **THEN** the Self Service accordion button renders with `rounded-lg` (8px border radius) around its active background fill.

### Requirement: Submenu items SHALL use 8px corner radius

Secondary submenu navigation buttons and links (including My Attendance, Meal Planner, Leave & Movement, Requests, TA/DA, Payslips, and My Performance) MUST render with an 8px (`rounded-lg`) border radius for both active and hover background fills.

#### Scenario: Secondary item active state
- **WHEN** the user navigates to `/attendance` or hovers over a secondary menu item
- **THEN** the submenu item row pill renders with `rounded-lg` (8px border radius) around its background.

### Requirement: Tertiary leaf navigation items SHALL use 8px corner radius

Deeply nested leaf action items (including Apply for Leave, Apply for Movement, Apply for TA/DA, My TA/DA List, Salary Payslip, and PF Payslip) MUST render with an 8px (`rounded-lg`) border radius for active and hover states.

#### Scenario: Active leaf item styling
- **WHEN** the user navigates to `/leave/apply` or `/movement/apply`
- **THEN** the active leaf item pill renders with `rounded-lg` (8px border radius) around its active background fill.
