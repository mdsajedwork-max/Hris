## Purpose

Defines how a learner sees an e-learning course outline: one solid panel of modules and steps, on the course page and beside the player.

## ADDED Requirements

### Requirement: One solid outline panel
The course outline SHALL be a single panel with one border and rounded outer corners, its sections (pre-test, each module, final test, feedback) separated by hairline dividers, not separate cards. Modules SHALL remain expandable, each header showing "Module N", the title and the done count.

#### Scenario: Outline beside the video
- **WHEN** a learner opens a lesson
- **THEN** the outline beside the video is one panel with dividers between modules

### Requirement: Edge-to-edge rows
Rows in the outline SHALL span the full panel width with no side margin and no rounded corners. The active row SHALL have a light blue background, blue text and a 3px blue bar on its left edge.

#### Scenario: Active lesson
- **WHEN** a learner is on a lesson
- **THEN** its row is full width, square-cornered, light blue with a blue left bar
