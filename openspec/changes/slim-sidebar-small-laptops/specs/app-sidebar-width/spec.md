## Purpose
Keeps the app's expanded sidebar from taking too much screen on small laptops while staying readable, and leaves large-screen layouts as they are.

## ADDED Requirements

### Requirement: Responsive expanded width
The expanded sidebar SHALL be narrower on smaller laptop screens and widen as the viewport grows.

#### Scenario: Small laptop
- **WHEN** the viewport is between 1024px and 1279px wide and the sidebar is expanded
- **THEN** the sidebar is 240px wide

#### Scenario: Standard laptop
- **WHEN** the viewport is between 1280px and 1535px wide and the sidebar is expanded
- **THEN** the sidebar is 256px wide

#### Scenario: Large screen
- **WHEN** the viewport is 1536px or wider and the sidebar is expanded
- **THEN** the sidebar is 268px wide, as before

#### Scenario: Collapsed
- **WHEN** the sidebar is collapsed
- **THEN** it remains the 72px icon rail at every screen size

### Requirement: Readable at the narrow width
At the narrow width the sidebar SHALL keep every navigation label legible, with one-line labels and slightly reduced spacing and label size.

#### Scenario: Longest labels
- **WHEN** the sidebar is 240px wide
- **THEN** "Learning & Development" and "Off boarding Management" fit on one line

#### Scenario: Overflowing label
- **WHEN** a label still does not fit its row
- **THEN** it is cut with an ellipsis and its full text is available as a tooltip

### Requirement: Behaviour unchanged
Narrowing the sidebar SHALL NOT change its behaviour.

#### Scenario: Existing interactions
- **WHEN** the sidebar is narrower
- **THEN** search, group expand/collapse, active-item indication and the collapse toggle work as before
