# ld-learning-points Specification

## Purpose
Defines how learners earn learning points in L&D, when those points count, and how totals are reported, so every screen (Achievements, Engagement balance, admin leaderboard and profiles) shows the same numbers.

## Requirements

### Requirement: Points sources
The system SHALL credit learning points only for e-learning courses, from three sources:
- each module quiz passed: 10 points per module;
- the final test passed: 50 points per course;
- the course completed: the course's own points value, or 100 when the course has none.

Live (instructor-led) trainings and pre-assessments SHALL credit no points.

#### Scenario: Course with quizzes and a final, fully passed
- **WHEN** a learner completes a course worth 100 points that has 3 module quizzes and a final test, passing all of them
- **THEN** the learner has earned 3 x 10 + 50 + 100 = 180 points from that course

#### Scenario: Course in progress
- **WHEN** a learner has passed 2 of 3 module quizzes and has not yet taken the final
- **THEN** the learner has earned 20 points from that course and no completion points

#### Scenario: Live training
- **WHEN** a learner attends every session of a live training
- **THEN** no points are credited for it

#### Scenario: Pre-assessment
- **WHEN** a learner passes a pre-assessment
- **THEN** no points are credited for it

### Requirement: A pass counts once
Each quiz, final test and completion SHALL credit its points at most once per learner per course, however many attempts the learner makes.

#### Scenario: Retaking a passed quiz
- **WHEN** a learner retakes a module quiz they already passed and passes again with a higher score
- **THEN** their points do not change

#### Scenario: Failing then passing the final
- **WHEN** a learner fails the final test twice and passes on the third attempt
- **THEN** they earn the final-test points once

### Requirement: Points are dated by when they were earned
Each credited point source SHALL be dated: a quiz by when it was first passed, the final test by its first passing attempt, completion by the completion date. Points "this year" SHALL be the sum of sources dated in the current calendar year. When a quiz pass has no recorded date (older records), it SHALL be dated by when the learner started the course.

#### Scenario: Points across a year boundary
- **WHEN** a learner passed two quizzes in December last year and completed the course in January this year
- **THEN** the quiz points count in last year's total and the completion points count in this year's total, and both count all-time

#### Scenario: Older record without a quiz date
- **WHEN** a quiz is recorded as passed with no pass date and the course was started this year
- **THEN** its points count this year

### Requirement: One rule everywhere
The learner's Achievements page, their Engagement points balance, the admin leaderboard and the admin learner profile SHALL all use this same rule, so a person's earned points are identical on every screen.

#### Scenario: Same total for learner and admin
- **WHEN** an admin opens a learner's profile and that learner opens Achievements
- **THEN** both show the same all-time earned points

#### Scenario: Balance follows the new rule
- **WHEN** a learner who has redeemed 100 points has earned 180 under this rule
- **THEN** their Engagement balance is 80
