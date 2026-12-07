# offboarding-clearance-matrix Specification

## Purpose
Defines the interactive department clearance list in the offboarding dossier, so users can see every unit's state at a glance, focus on one unit at a time, and authorize clearances with clear, gated actions.

## Requirements

### Requirement: Section header with unit rail
The section header SHALL show the title, the cleared count out of total units, and a rail of one icon tile per department, toned by that department's state. Selecting a tile SHALL expand that department's row and scroll it into view.

#### Scenario: Rail tones
- **WHEN** the section is displayed
- **THEN** each tile is green for cleared, red for dues outstanding, amber for pending or exit-interview-needed, and muted for locked

#### Scenario: Jump from rail
- **WHEN** the user selects a department tile
- **THEN** that department's row expands, any other expanded row collapses, and the row is scrolled into view

### Requirement: Focus accordion
At most one department row SHALL be expanded at a time. Collapsed rows SHALL occupy a single line showing the department icon tile, name, responsible party, and one key fact.

#### Scenario: Collapsed key fact
- **WHEN** a row is collapsed
- **THEN** it shows exactly one fact: the cleared date for cleared units, the dues amount for AEFPS with dues, "Exit interview needed" for HR without an exit interview, "Locked · N left" for gated Finance, or remaining checks and SLA for other pending units

#### Scenario: Toggle a row
- **WHEN** the user clicks a collapsed row header
- **THEN** it expands and the previously expanded row collapses

#### Scenario: Collapse the open row
- **WHEN** the user clicks the expanded row header
- **THEN** it collapses and no row is expanded

### Requirement: Next-up guidance
The list SHALL auto-expand the first pending department that is not locked when the case loads and after each authorization. Authorization order SHALL NOT be enforced beyond the existing Finance gate.

#### Scenario: Initial focus
- **WHEN** a case with pending departments is opened
- **THEN** the first pending, non-locked department is expanded

#### Scenario: Advance after authorization
- **WHEN** the user authorizes the expanded department
- **THEN** it collapses showing its cleared state and the next pending, non-locked department expands

#### Scenario: All cleared
- **WHEN** every department is cleared
- **THEN** no row is expanded and the header shows all units cleared in green

#### Scenario: Case switch
- **WHEN** the user switches to another case
- **THEN** focus is recalculated for that case

### Requirement: Ready-only actions
The expanded card SHALL show an Authorize action in its footer that is enabled only when the unit is ready. HR and AEFPS gates SHALL show their own action, and locked Finance SHALL show an explanation instead of a button.

#### Scenario: Checklist unit
- **WHEN** a unit with verification items is expanded and not all items are ticked
- **THEN** the items are shown as selectable checkbox rows with a progress indicator, and the Authorize button is visible but disabled with a hint naming what remains

#### Scenario: Checklist complete
- **WHEN** all of a unit's verification items are ticked
- **THEN** the primary Authorize button becomes enabled and the hint confirms the unit is verified

#### Scenario: AEFPS dues
- **WHEN** AEFPS with dues is expanded
- **THEN** the user picks deduct-from-Top-Sheet or paid-at-cash-desk and a danger "Resolve & authorize" button submits the chosen resolution with the same remarks as before

#### Scenario: HR gate
- **WHEN** HR is expanded and the exit interview is not submitted
- **THEN** an explanation and a "Fill exit interview" action are shown instead of Authorize

#### Scenario: Finance gate
- **WHEN** Finance is expanded while other units are pending
- **THEN** a lock note lists the pending units and no action button is shown

### Requirement: Checklist persistence preserved
Ticked verification items and the AEFPS resolution choice SHALL persist per case across case switches and view changes, as before.

#### Scenario: Return to a case
- **WHEN** the user ticks items, switches case, and comes back
- **THEN** the same items are still ticked

### Requirement: Keyboard and motion
Row headers SHALL be keyboard operable and expansion SHALL animate briefly.

#### Scenario: Keyboard navigation
- **WHEN** a row header has focus
- **THEN** Up/Down moves focus to the previous/next row header and Enter or Space toggles expansion

#### Scenario: Motion
- **WHEN** a row expands or collapses
- **THEN** its body slides open or closed in about 150ms
