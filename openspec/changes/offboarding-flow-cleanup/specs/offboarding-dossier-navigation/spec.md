## ADDED Requirements

### Requirement: Queue-aware case navigation

Prev/Next in the dossier SHALL move through the cases currently visible in the directory (after KPI, search, stage, unit and blocker filters, in displayed order). The position indicator SHALL show the position within that queue. Prev is disabled on the first case and Next on the last; navigation SHALL NOT wrap.

#### Scenario: Filtered queue
- **WHEN** the directory is filtered to "Ready for Audit" showing 2 cases and the user opens the first
- **THEN** the indicator reads "Case 1 of 2" and Next moves to the second case only

#### Scenario: Ends of queue
- **WHEN** the user is on the last case in the queue
- **THEN** Next is disabled and does not wrap to the first

### Requirement: Single back-navigation set

The dossier SHALL offer return to the directory via the breadcrumb, the sticky bar button and the Esc key only.

#### Scenario: No duplicate controls
- **WHEN** the dossier is open
- **THEN** no floating return button and no bottom return/Prev/Next bar are shown

### Requirement: Modal-aware Esc

Pressing Esc while a modal is open SHALL close only that modal and SHALL NOT leave the dossier.

#### Scenario: Esc with modal
- **WHEN** a modal is open over the dossier and the user presses Esc
- **THEN** the modal closes and the dossier remains open

### Requirement: Intake opens the new case

After a new separation is created, the system SHALL open that case's dossier.

#### Scenario: Create separation
- **WHEN** the user submits the New Separation form
- **THEN** the new case's dossier is displayed

### Requirement: Case-scoped global actions

"Exit Interview" and "Settlement Top-Sheet" header actions SHALL only be available when a specific case is open, and SHALL act on that case.

#### Scenario: Directory view
- **WHEN** the directory view is shown
- **THEN** the header does not offer case-scoped Exit Interview or Settlement Top-Sheet actions
