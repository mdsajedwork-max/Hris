## ADDED Requirements

### Requirement: Sticky bar collapses to full-width when stuck

The system SHALL detect when the dossier action bar reaches the top of the viewport (stuck state) and transition it from a rounded card appearance to a full-width bar. When stuck, the bar SHALL have no rounded corners, no side padding, no shadow, and its background SHALL extend to the viewport edges. A bottom border SHALL remain to separate the bar from content below.

#### Scenario: Bar transitions to full-width when scrolled to top
- **WHEN** the user scrolls the dossier view downward and the action bar reaches the top of the viewport
- **THEN** the bar loses its rounded corners, side padding, and shadow, and its background extends full-width

#### Scenario: Bar returns to card state when scrolled away
- **WHEN** the user scrolls back up so the action bar is no longer at the top of the viewport
- **THEN** the bar restores its rounded corners, side padding, and shadow

#### Scenario: Bottom border remains when stuck
- **WHEN** the bar is in the stuck state
- **THEN** a bottom border is visible separating the bar from the content below

### Requirement: Sticky bar content remains constrained

The system SHALL keep the inner content of the sticky bar (buttons, case counter) within a centered max-width container when the bar is in the stuck state, preventing content from stretching excessively on wide screens.

#### Scenario: Content stays centered on wide screens
- **WHEN** the bar is stuck and the viewport is wider than the max-width container
- **THEN** the buttons and case counter remain within the centered container, not stretched to the viewport edges

### Requirement: Sticky bar transition is animated

The system SHALL animate the transition between the normal card state and the stuck full-width state over 200ms, creating a smooth visual collapse rather than an abrupt change.

#### Scenario: Transition is smooth
- **WHEN** the bar transitions between normal and stuck states
- **THEN** the change is animated over 200ms with an ease timing function
