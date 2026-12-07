## Purpose
Defines how a course leaderboard is presented so the learner sees the leaders, their own position and the distance to the next rank, with restrained interaction.

## ADDED Requirements

### Requirement: Podium and ranked list
The leaderboard SHALL show the top three learners on a podium and everyone else in a ranked list below, or a plain ranked list when there are fewer than three learners.

#### Scenario: Three or more learners
- **WHEN** the selected course has at least three ranked learners
- **THEN** ranks 1 to 3 appear on a podium (2nd, 1st, 3rd left to right) with avatar initials, name and score, and ranks 4 and below appear in a list

#### Scenario: Fewer than three learners
- **WHEN** the selected course has fewer than three ranked learners
- **THEN** only the ranked list is shown, with no empty podium places

### Requirement: Learner's own position
The learner's own row SHALL be clearly marked and always reachable.

#### Scenario: Inside the top ten
- **WHEN** the learner is ranked in the top ten
- **THEN** their row (or podium place) is highlighted as "You"

#### Scenario: Outside the top ten
- **WHEN** the learner is ranked below ten
- **THEN** a pinned "You" row with their rank and score stays visible at the bottom of the list, with the score gap to the next rank up

### Requirement: Row detail on hover
Hovering or focusing a row SHALL reveal more detail without changing the layout.

#### Scenario: Hover detail
- **WHEN** the learner hovers or focuses a row
- **THEN** the row lifts slightly and a tooltip shows the department, completion date (if any) and the score gap to the learner above

### Requirement: Restrained motion
Motion SHALL be subtle, run once, and be disabled under reduced-motion preferences.

#### Scenario: Entrance
- **WHEN** the leaderboard first appears
- **THEN** the podium columns rise in order, scores count up and row score bars fill once

#### Scenario: Course change
- **WHEN** the learner selects a different course
- **THEN** rows re-order smoothly rather than swapping instantly

#### Scenario: Reduced motion
- **WHEN** the system requests reduced motion
- **THEN** everything appears in its final state without animation

### Requirement: Empty state
The leaderboard SHALL handle a course without ranked learners.

#### Scenario: No one ranked
- **WHEN** the selected course has no ranked learners
- **THEN** a short message is shown instead of an empty podium or list
