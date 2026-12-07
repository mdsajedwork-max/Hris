# directory-dossier-navigation Specification

## Purpose
Specifies contextual transition behavior between the master separation directory table and the employee case dossier view.

## Requirements

### Requirement: Dossier view opens contextually from table records
The system SHALL provide access to an employee's Case Dossier directly from the separation directory table row without requiring top-level header tabs.

#### Scenario: User clicks Open Dossier on table row
- **WHEN** user clicks the "Open Dossier" CTA on any employee row in the Separation Directory
- **THEN** the system SHALL switch to the Case Dossier view for the selected employee

#### Scenario: User returns to directory
- **WHEN** user clicks "‹ Return to Directory" or presses the Esc shortcut from within a Case Dossier
- **THEN** the system SHALL return to the Separation Directory table view

### Requirement: Top action bar contains only action buttons
The header action bar on the offboarding page SHALL display action CTAs without segmented view mode tabs.

#### Scenario: Header action bar rendering
- **WHEN** the user views the offboarding page
- **THEN** the header SHALL show the title, subtitle, "+ Exit Interview", and "Settlement Top-Sheet" buttons without view mode tabs
