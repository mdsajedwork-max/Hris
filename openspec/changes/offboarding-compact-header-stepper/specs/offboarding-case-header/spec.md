## Purpose
Defines a compact, low-emphasis case header and SOP progress line so users see the employee and workflow position at a glance without the section dominating the page.

## ADDED Requirements

### Requirement: Flat compact header
The case header SHALL present employee identity and status without an outer card, border, divider, pill badge or bordered chip.

#### Scenario: Header content
- **WHEN** an offboarding case is displayed
- **THEN** it shows an initials avatar, the name, the employee code as plain text, the status as a coloured dot with text, and one muted line with designation, department, unit and last working day

#### Scenario: Quick actions
- **WHEN** the header is displayed
- **THEN** Top-Sheet and Exit Interview appear as borderless icon-and-text actions, with the Exit Interview dot showing submitted or pending

### Requirement: Dot progress line
The SOP workflow SHALL be shown as a single line of seven dots with short labels below, instead of seven cards.

#### Scenario: Step states
- **WHEN** the stepper is displayed
- **THEN** completed steps are solid green with a check, the current step is larger with a soft ring, upcoming steps are hollow grey, and the connecting line is green up to the current step

#### Scenario: Labels and detail
- **WHEN** the stepper is displayed
- **THEN** each dot has a short label, the current step additionally shows its owner, and hovering any step reveals its full name, owner and date

#### Scenario: SOP reference
- **WHEN** the user hovers the stepper
- **THEN** the SOP reference (AVG SOP/AVG/HR/24/005/v1) is available as a tooltip and is not shown as a long title

### Requirement: Compact footprint
The combined header and stepper SHALL occupy substantially less vertical space than before, targeting about half.

#### Scenario: Desktop height
- **WHEN** the block is displayed on desktop
- **THEN** its height is approximately 110px

#### Scenario: Small screens
- **WHEN** the viewport is narrow
- **THEN** only the current step label is shown and the layout does not overflow horizontally
