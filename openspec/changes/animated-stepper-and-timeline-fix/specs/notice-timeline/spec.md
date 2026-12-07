## Purpose

Defines how the notice timeline positions its markers and labels so everything stays inside its container at any dates or widths.

## ADDED Requirements

### Requirement: Contained markers and labels
The timeline SHALL keep all marker circles and label text within its container's bounds: the first label left-aligned to the left edge, the last label right-aligned to the right edge, and end markers inset by their own radius.

#### Scenario: End labels
- **WHEN** the timeline renders
- **THEN** "Submitted" starts at the left edge and "Expected payment" ends at the right edge, with no clipped text

### Requirement: No label collision
The middle (last working day) label SHALL be centred on its marker but, when it would overlap an end label, SHALL be placed above the line instead of below it.

#### Scenario: Short notice
- **WHEN** the last working day is very close to the submission date
- **THEN** its label appears above the line and does not overlap "Submitted"

#### Scenario: Last day near payment
- **WHEN** the last working day is close to the payment date
- **THEN** its label appears above the line and does not overlap "Expected payment"

### Requirement: Narrow widths
At phone widths the labels SHALL wrap or abbreviate instead of overflowing.

#### Scenario: Mobile
- **WHEN** the container is narrower than 360px
- **THEN** no label extends outside the container
