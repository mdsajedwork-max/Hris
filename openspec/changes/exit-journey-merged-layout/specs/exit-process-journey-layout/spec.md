## Purpose

Defines the combined heads-up and journey layout on the Exit Process page, so the cautions and the seven-step roadmap read as one guided section that matches the hero's visual style.

## ADDED Requirements

### Requirement: Two-column merged section
The page SHALL present "Good to know first" and "Your journey" in a single section: heads-up on the left and journey on the right on wide viewports.

#### Scenario: Desktop
- **WHEN** the viewport is at or above the large breakpoint
- **THEN** the heads-up panel appears left of the journey grid, in the same section

#### Scenario: Narrow viewport
- **WHEN** the viewport is below the large breakpoint
- **THEN** the heads-up panel appears above the journey grid

### Requirement: Stacked heads-up panel
The heads-up panel SHALL list its three items vertically, keep the amber caution styling with no red styling, and show a static dot-matrix decoration in its bottom-right corner that is ignored by assistive technology.

#### Scenario: Items stacked
- **WHEN** the panel renders
- **THEN** the three items appear one under another in their original order

### Requirement: Journey card grid
The journey SHALL render the seven steps in a grid of four columns on desktop, two on tablet and one on mobile. The seventh step SHALL span two columns where the grid has two or more columns so that no empty cell remains.

#### Scenario: Desktop grid
- **WHEN** the grid renders at desktop width
- **THEN** steps 1 to 4 fill the first row and steps 5 and 6 plus a double-width step 7 fill the second row

#### Scenario: Mobile
- **WHEN** the viewport is phone width
- **THEN** cards stack in one column in step order

### Requirement: Hero-matched card style
Step cards SHALL use white elevated surfaces, a large faint step number, a bold title, a one-line description and owner, and an "Action from you" tag only on steps needing employee action. Colours SHALL come from theme tokens so dark mode remains legible.

#### Scenario: Action tag
- **WHEN** the cards render
- **THEN** only steps 1, 3 and 4 show the "Action from you" tag

### Requirement: Help card separate
The "Need help?" card SHALL remain a separate footer element and MUST NOT appear inside the step grid.

#### Scenario: Help placement
- **WHEN** the page renders
- **THEN** the help card appears below the merged section, outside the grid
