# offboarding-workspace-navigation Specification

## Purpose
Defines the Master-Detail information architecture, interactive KPI faceted filtering, view-mode switching between the separation directory queue and active case dossier, multi-attribute search and filtering, and inline clearance progress indicators for offboarding management.

## Requirements

### Requirement: Master-Detail Workspace View Mode Switcher
The system SHALL provide a view-mode navigation mechanism between "Separation Directory" (master queue view) and "Case Dossier" (focused employee detail workspace), defaulting to the Directory view upon page load.

#### Scenario: Switching from Directory to Dossier view
- **WHEN** user clicks "Open Dossier" or "Inspect" on an employee row in the Separation Directory
- **THEN** the system SHALL switch view mode to "Case Dossier" for that selected employee without requiring manual vertical scrolling
- **THEN** the system SHALL display a breadcrumb link allowing the user to return to the Separation Directory

#### Scenario: Returning to Directory view
- **WHEN** user clicks the "‹ Back to Directory" breadcrumb in Case Dossier view
- **THEN** the system SHALL switch view mode back to "Separation Directory" preserving the previous search query, unit filter, and scroll position

### Requirement: Interactive KPI Filter Facets
The system SHALL support interactive KPI metric cards that serve as one-click faceted filters for the separation directory.

#### Scenario: Filtering by Pending Clearances KPI
- **WHEN** user clicks the "Pending Clearances" KPI card
- **THEN** the separation directory SHALL immediately filter to show only records currently with `In Clearance` status
- **THEN** the clicked KPI card SHALL display an active selection ring and an indicator to clear the facet

#### Scenario: Resetting KPI filter
- **WHEN** user clicks an already active KPI card or a "Clear Filter" button
- **THEN** the system SHALL reset the KPI facet and show all separation records matching the remaining text or unit criteria

### Requirement: Multi-Criteria Directory Search and Filtering
The Separation Directory SHALL provide multi-attribute filtering across search text, business unit, SOP workflow stage, and blocking clearance department.

#### Scenario: Filtering by SOP Stage
- **WHEN** user selects a stage filter pill such as "Ready for Audit"
- **THEN** the directory table SHALL display only employee records whose overall status is "Ready for Audit"

#### Scenario: Filtering by Blocking Department
- **WHEN** user selects a department from the "Pending Department" dropdown (e.g. "IT Infrastructure")
- **THEN** the directory table SHALL display only employees who have an uncleared/pending status in that specific department

### Requirement: Inline Clearance Progress Indicators
The Separation Directory SHALL display an inline micro-progress indicator for each employee record summarizing departmental clearance completion.

#### Scenario: Viewing clearance completion count
- **WHEN** an employee has 6 out of 8 departments cleared
- **THEN** the directory row SHALL render a progress indicator displaying "6/8 Cleared" with proportional color coding (amber for in-progress, emerald for fully cleared)

### Requirement: Case Dossier Operational Tabs and Employee Cycling
The Case Dossier workspace SHALL provide focused sub-tab navigation and quick cycling controls between employee cases.

#### Scenario: Cycling to next employee
- **WHEN** user clicks the "Next Employee →" button in the Dossier workspace
- **THEN** the system SHALL load the next employee in the filtered list into the Dossier view without returning to the directory table

#### Scenario: Switching between Clearance Matrix and Settlement Top-Sheet
- **WHEN** user clicks the "Settlement Top-Sheet" tab in the Dossier view
- **THEN** the system SHALL display the itemized calculation sheet and hide the clearance matrix, keeping the screen compact and focused
