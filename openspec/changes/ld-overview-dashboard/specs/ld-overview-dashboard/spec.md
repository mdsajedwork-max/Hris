## Purpose

Presents the L&D figures on the Learning Overview tab as a dashboard of chart cards that admins can read at a look and click into.

## ADDED Requirements

### Requirement: Dashboard layout
The Overview tab SHALL show, top to bottom: a row of four KPI cards, each with its figure, caption and a small chart; then bordered chart cards with a title and one-line explanation: enrollment status (donut) beside the learning journey (funnel); progress by department (columns with the company-average line) at full width; man-hours by department beside upcoming sessions (timeline); the catalogue as one stacked bar; top performers last (admins only). On narrow screens the cards SHALL stack.

#### Scenario: Open Overview
- **WHEN** an admin opens Learning Overview
- **THEN** the KPI cards and the chart cards show, each chart in its own card with a title

### Requirement: Charts lead to people
Clicking a donut segment SHALL open People filtered by that status, and clicking a department column SHALL open People filtered by that department.

#### Scenario: Department click
- **WHEN** the admin clicks the Finance column in Progress by department
- **THEN** the People tab opens filtered to Finance

### Requirement: Catalogue bar
The catalogue card SHALL show one stacked bar of the trainings by state (published, pending review, draft, archived) with a key and counts, and the split between e-learning courses and live trainings.

#### Scenario: Catalogue
- **WHEN** there are 22 published, 1 pending and 2 draft trainings
- **THEN** the bar shows three segments sized to those counts with a key
