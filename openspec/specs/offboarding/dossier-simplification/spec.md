# offboarding/dossier-simplification Specification

## Purpose
Simplifies the Case Dossier interface by removing nested sub-tabs, removing demo-only bypass buttons, and providing a clean exit interview form state.

## Requirements

### Requirement: Streamlined Dossier Workspace
The Case Dossier SHALL render the multi-department clearance matrix and the settlement top-sheet calculation side-by-side in a responsive layout without nested view filter sub-tabs.

#### Scenario: Dossier layout presentation
- **WHEN** user opens a case dossier from the Separation Directory
- **THEN** the system SHALL display the navigation bar with Return to Directory, case position counter, and prev/next controls, followed by the pipeline stepper, stage controller, clearance matrix, and settlement calculator without any secondary dual-view/matrix-only sub-tab switcher

### Requirement: Production-Clean Stage Action Controller
The stage action controller SHALL only present production approval and workflow progression actions, omitting debug bypass buttons.

#### Scenario: Stage action buttons
- **WHEN** user views the stage action controller for an active or completed case
- **THEN** the controller SHALL NOT display "Fast Clear All" or "Reset Record" buttons

### Requirement: Interactive Blank Exit Interview Form
The exit interview modal SHALL open with clean, unselected defaults ready for data entry.

#### Scenario: Open Exit Interview Form
- **WHEN** user opens the Exit Interview modal for an employee case
- **THEN** the form SHALL show blank reason selection, clean star ratings, and empty feedback text area ready for fresh entry
