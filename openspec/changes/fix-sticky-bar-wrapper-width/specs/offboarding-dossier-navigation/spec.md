## ADDED Requirements

### Requirement: Case controls right-aligned in every sticky bar state

The system SHALL keep the "Case X of Y" indicator and Prev/Next buttons at the right edge of the dossier action bar, and "Return to Directory" at the left edge, both before and after the bar becomes stuck on scroll (on viewports where the bar lays out horizontally).

#### Scenario: Normal (unstuck) state
- **WHEN** the dossier view is open and the page is at the top
- **THEN** the case controls are at the right edge of the bar and "Return to Directory" is at the left edge

#### Scenario: Stuck state
- **WHEN** the user scrolls so the bar is stuck to the top
- **THEN** the case controls remain at the right edge of the bar's content area

#### Scenario: No layout jump on transition
- **WHEN** the bar toggles between unstuck and stuck
- **THEN** the horizontal positions of the two control groups do not swap sides
