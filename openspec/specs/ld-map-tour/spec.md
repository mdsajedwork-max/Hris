# ld-map-tour Specification

## Purpose
A short guided tour of the L&D mind map, with every node expanded, so a client sees the whole scope of what has been built in about a minute.

## Requirements

### Requirement: Short tour with all nodes expanded
The L&D mind map page SHALL offer a "Take the map tour" control. The tour SHALL open the map with every node expanded and fitted to the screen. It SHALL take about six steps:
1. What the map shows
2. The Learn branch
3. The Teach branch
4. The Manage branch
5. The legend of shapes and role tags
6. Clicking a node opens its screen as its role

#### Scenario: Start the tour
- **WHEN** the user presses "Take the map tour" while some nodes are collapsed
- **THEN** every node expands, the map fits the screen, and step 1 shows

### Requirement: Expanded map from its address
The L&D mind map SHALL open with every node expanded when its address asks for it (for example `?expand=all`). Without that, it SHALL open as it does today. The Offboarding mind map SHALL behave as it does today.

#### Scenario: Link opens expanded
- **WHEN** the user opens the L&D mind map with the expand-all address
- **THEN** no node is collapsed

### Requirement: Tour ending
The tour's last step SHALL offer Finish, which closes the tour on the map. It SHALL also offer Start the full journey, which opens the L&D app and starts the journey guide at its first act. The tour SHALL be in English and Bangla. It SHALL not change any demo data.

#### Scenario: Continue to the journey
- **WHEN** the user presses Start the full journey on the last step
- **THEN** the L&D app opens and the journey guide shows its welcome step

### Requirement: Reachable from the simulator
The dev simulator SHALL offer "Map tour" next to "Play guide". It SHALL open the mind map and start the tour.

#### Scenario: From the simulator
- **WHEN** the user presses Map tour in the dev simulator
- **THEN** the L&D mind map opens, expanded, with the tour's first step
