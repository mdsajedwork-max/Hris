## ADDED Requirements

### Requirement: Sticky bar controls keep a constant edge gap

The sticky dossier action bar SHALL keep "Return to Directory" and the case controls at the same horizontal distance from the dossier content edges whether or not the bar is stuck, on any viewport width where the bar lays out horizontally.

#### Scenario: Stuck on a wide screen
- **WHEN** the user scrolls so the bar sticks to the top on a wide viewport
- **THEN** "Return to Directory" aligns with the left edge and the case controls with the right edge of the dossier content below

#### Scenario: No horizontal shift on transition
- **WHEN** the bar toggles between unstuck and stuck
- **THEN** the left and right control groups do not move horizontally
