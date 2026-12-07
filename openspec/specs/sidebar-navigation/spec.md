# sidebar-navigation Specification

## Purpose
Provides a 1:1 pixel-accurate visual hierarchy, active branch indicators, tree connector lines, accurate iconography, and profile presentation for the enterprise HRIS Left Sidebar navigation.

## Requirements

### Requirement: Active Navigation Hierarchy and Indicator Bar
The sidebar SHALL render a distinct visual hierarchy for active navigation paths, including a vertical primary blue indicator bar on the far-left edge of the active top-level group, and soft blue pill backgrounds on both ancestor groups and the active leaf route.

#### Scenario: Navigating to an active sub-route
- **WHEN** the current route is `/leave/apply`
- **THEN** the top-level parent `Self Service` displays a 3.5px primary blue vertical indicator on its far-left edge
- **THEN** both `Self Service` and its child accordion `Leave & Movement` display soft blue pill backgrounds
- **THEN** the active leaf item `Apply for Leave` displays a soft blue pill background with primary blue text and icon

#### Scenario: Navigating to an inactive route or root
- **WHEN** the current route is not under a group
- **THEN** no vertical indicator bar is displayed on inactive parent groups
- **THEN** inactive groups and items display neutral text and transparent backgrounds with hover states

### Requirement: Vertical Dotted Tree Connector Lines
The sidebar SHALL render delicate vertical dotted connector lines to visualize the parent-child relationship within expanded navigation groups.

#### Scenario: Expanding a parent group
- **WHEN** the `Self Service` parent accordion is expanded
- **THEN** a vertical dotted line (`border-l border-dotted border-slate-300`) runs continuously alongside its child items
- **THEN** nested accordion children (`Leave & Movement`) display a secondary nested dotted line connecting leaf action items

#### Scenario: Collapsing the sidebar
- **WHEN** the sidebar is collapsed into mini icon-only mode
- **THEN** all tree connector lines and text labels are hidden

### Requirement: Exact 1:1 Navigation Iconography
The sidebar SHALL display accurate icons matching the target reference design across all navigation items.

#### Scenario: Viewing the Apply for Movement item
- **WHEN** the `Leave & Movement` section is viewed
- **THEN** the `Apply for Movement` item displays an athletic sneaker/shoe icon rather than generic footprints

#### Scenario: Viewing the My Performance section
- **WHEN** the `My Performance` section is viewed
- **THEN** it displays a feedback/dialogue speech bubble icon rather than a bar chart

#### Scenario: Viewing the Requests section
- **WHEN** the `Requests` section is viewed
- **THEN** it displays a document tray / drawer request glyph rather than a generic text document

### Requirement: Clean Header and Search Input Styling
The sidebar header SHALL present a focused brand lockup without redundant inline collapse controls, and the search input SHALL render with refined borders.

#### Scenario: Viewing the brand header
- **WHEN** the sidebar is expanded
- **THEN** the header displays the `[H]` mark and `HRIS` title without an internal `<` collapse chevron button

#### Scenario: Viewing the menu search input
- **WHEN** the search input is rendered
- **THEN** it displays with a subtle 1px border (`border-slate-200`), 10px corner radius, search magnifying icon, and placeholder text `Search menus...`

### Requirement: User Profile Card Visual Finish
The bottom pinned profile card SHALL render with an accented avatar and clean typography.

#### Scenario: Inspecting the avatar ring
- **WHEN** the profile card is rendered
- **THEN** the avatar circle displays an outer soft blue ring (`ring-4 ring-blue-100 dark:ring-blue-900/30`)
- **THEN** the user name is rendered in bold dark text alongside the uppercase blue `EMPLOYEE` badge and `AVL - NL` text
