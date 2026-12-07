# sidebar-active-indicator Specification

## Purpose
Defines the exact height confinement, vertical positioning, and boundary constraints of the top-level active branch indicator bar in the HRIS left sidebar.

## Requirements

### Requirement: Height Confinement of Active Branch Indicator
The primary blue vertical indicator bar on the active parent group SHALL be strictly confined to the height of the top-level parent row header (~40px) and SHALL NOT extend into child accordion items, submenus, or dotted tree connector lines.

#### Scenario: Active parent group expanded with multiple children
- **WHEN** the `Self Service` parent accordion is expanded and contains an active sub-route
- **THEN** the primary blue vertical indicator bar is displayed only alongside the `Self Service` button row (~40px height)
- **THEN** the vertical indicator terminates at the bottom boundary of the `Self Service` row pill
- **THEN** the left boundary alongside the child items (`My Attendance`, `Leave & Movement`, etc.) remains free of any blue indicator bar

#### Scenario: Active parent group collapsed
- **WHEN** the `Self Service` parent accordion is closed while containing an active route
- **THEN** the indicator bar remains strictly flush and confined to the `Self Service` row height
