# offboarding/separation-intake Specification

## Purpose
Provides a user-friendly modal intake interface to register new employee separations and automatically populate the offboarding workflow queue.

## Requirements

### Requirement: Register New Employee Separation
The system SHALL provide a "New Separation" modal trigger in the offboarding interface that allows HR users to register a separation case.

#### Scenario: Open New Separation modal
- **WHEN** user clicks the "+ New Separation" header action button
- **THEN** the system SHALL display the New Separation intake modal dialog with empty input fields and proper focus

#### Scenario: Successful submission of separation intake
- **WHEN** user provides employee code, name, designation, department, unit, separation type, and last working day, and clicks "Register Case"
- **THEN** the system SHALL validate the required fields, create a new active separation record with standard 8-department clearance checklists, prepend it to the active separations directory, update the KPI counters, and close the modal

#### Scenario: Form validation on missing required inputs
- **WHEN** user attempts to submit without specifying employee name, code, or last working day
- **THEN** the system SHALL highlight the invalid fields and prevent submission
