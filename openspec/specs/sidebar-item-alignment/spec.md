# sidebar-item-alignment Specification

## Purpose
Ensures consistent horizontal right-side margins, equal right spacing, and strict vertical alignment of accordion chevron indicators across all levels of the left sidebar navigation hierarchy.

## Requirements

### Requirement: Equal Right Margin across All Navigation Hierarchy Levels
All navigation items—including top-level routes, expanded sub-items, and nested child actions—SHALL terminate at the identical 12px right margin from the sidebar's right border.

#### Scenario: Inspecting sub-items under Self Service
- **WHEN** the `Self Service` accordion is expanded
- **THEN** all sub-items (`My Attendance`, `Meal Planner`, `Leave & Movement`, etc.) end at the exact same 12px right boundary as `Self Service` and `Dashboard`
- **THEN** no sub-item bulges outward past the right boundary of the parent menu items

#### Scenario: Inspecting nested leaf actions under Leave & Movement
- **WHEN** the `Leave & Movement` accordion is expanded
- **THEN** `Apply for Leave` and `Apply for Movement` terminate at the exact same 12px right boundary as `Leave & Movement` and `Self Service`

### Requirement: Vertical Alignment of Chevron Controls
All accordion chevron indicators (`ChevronDown`) across parent groups and nested accordion items SHALL align vertically along a single straight right-hand vertical axis.

#### Scenario: Aligning chevron controls in expanded branch
- **WHEN** multiple accordion parents (`Self Service`, `Leave & Movement`, `Requests`, `TA/DA`, `Payslips`, `My Performance`) are rendered
- **THEN** all of their respective chevron icons align vertically in a single uniform column
