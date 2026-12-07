## Purpose
Defines how the learner dashboard shows course progress, final-test status and recent activity so a learner sees where they stand and what to do next, compactly and with restrained interactivity.

## ADDED Requirements

### Requirement: Summary strip
The dashboard SHALL show a compact strip with overall progress, courses completed out of assigned, final-test status (passed and still open) and a seven-day activity indicator.

#### Scenario: Strip content
- **WHEN** the learner has assigned courses
- **THEN** the strip shows overall percentage, "done / assigned", final tests passed and open, and which of the last seven days had learning activity

#### Scenario: Entrance animation
- **WHEN** the strip scrolls into view
- **THEN** the numbers count up and the progress ring draws once

### Requirement: Course rows with titles
Each assigned course SHALL appear as one row showing its title (with the code as secondary text), percentage, a segmented progress strip, a status line and its final-test state.

#### Scenario: Segmented strip
- **WHEN** a course row is shown
- **THEN** it has one block per module (e-learning) or per session (live training), with completed blocks solid, the current block softly pulsing and upcoming blocks hollow

#### Scenario: Block detail
- **WHEN** the learner hovers or focuses a block
- **THEN** its module or session name is shown

#### Scenario: Row navigation
- **WHEN** the learner activates a row
- **THEN** the course opens

#### Scenario: Final-test state
- **WHEN** a course has a final test
- **THEN** the row shows not taken (with attempts left as dots), passed (with a checkmark), or not passed yet; courses without a final test show none

### Requirement: Filtering
The dashboard SHALL let the learner filter rows by All, In progress and Done, with rows re-ordering smoothly.

#### Scenario: Switching filter
- **WHEN** the learner selects a filter tab
- **THEN** only matching courses remain and the others leave without a jump

### Requirement: Restrained motion and accessibility
Motion SHALL be subtle, non-looping apart from the current-block pulse, and disabled under reduced-motion preferences; all interactive elements SHALL be keyboard operable.

#### Scenario: Completion moment
- **WHEN** a course is at 100%
- **THEN** a checkmark draws once and then stays static

#### Scenario: Reduced motion
- **WHEN** the system requests reduced motion
- **THEN** numbers, rings and blocks appear in their final state without animation

### Requirement: Empty states
The section SHALL handle learners with no courses or no final tests without empty charts.

#### Scenario: No final tests
- **WHEN** none of the learner's courses has a final test
- **THEN** the final-test figure and per-row test state are omitted rather than showing zeros
