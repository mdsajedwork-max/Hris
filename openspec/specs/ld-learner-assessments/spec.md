# ld-learner-assessments Specification

## Purpose
Lets a learner see the tests open to them and take a course's pre-test and final test under the course's rules (question count, time limit, attempts, pass mark, answer review), with results recorded for analytics.

## Requirements

### Requirement: Exams list
The Exams page SHALL list the acting person's course tests in three tabs:
- **Available:** unlocked and not yet passed.
- **Assigned:** in enrolled courses but still locked.
- **Completed:** passed, or no attempts left.

It SHALL be searchable by course. Each row SHALL show the test kind, the attempts used out of allowed, the best score and an action.

#### Scenario: Locked test
- **WHEN** a course's lessons are not all done
- **THEN** its final test is in Assigned with the reason "Finish the lessons first"

### Requirement: Taking a test
A test SHALL draw the course's configured number of questions from its question bank, with questions and options in a shuffled order that is different per attempt. A time limit SHALL count down; at 0 the test SHALL submit automatically. Reloading the page during an attempt SHALL continue the same attempt and clock. The learner SHALL be able to move between questions and see which are answered before submitting.

#### Scenario: Time runs out
- **WHEN** the timer reaches 0
- **THEN** the test submits with the answers given so far, and unanswered questions count as skipped

#### Scenario: Reload mid-test
- **WHEN** the learner reloads during an attempt with 6 minutes left
- **THEN** the same questions and answers are shown with about 6 minutes left

### Requirement: Scoring and result
The score SHALL be the marks earned scaled to the course's full mark. A multi-choice question SHALL be correct only when exactly the correct options are chosen. The test SHALL be passed when the score % is at or above the pass mark. The result screen SHALL show:
- the score, pass or fail, and the attempts left;
- when the course shows answers, each question with the learner's choice and the correct options.

The attempt SHALL be recorded with a per-question outcome (correct, wrong or skipped).

#### Scenario: Pass
- **WHEN** the pass mark is 70% and the learner scores 16 of 20
- **THEN** the result shows 80% Passed

#### Scenario: Answers hidden
- **WHEN** the course does not show answers
- **THEN** the result shows only the score and pass or fail

#### Scenario: Real attempt in analytics
- **WHEN** the learner submits an attempt
- **THEN** the admin course analytics count it in attempts, pass rate and the question breakdown

### Requirement: Attempts and extra attempts
The learner SHALL get the course's maximum number of attempts for the final test. When they are used up without a pass:
- if the course allows extra attempts, the learner SHALL be able to request one with a reason; this creates an assessment-extension request in Responses, and approval grants one more attempt;
- otherwise the test SHALL show "No attempts left".

#### Scenario: Request another attempt
- **WHEN** a learner fails every allowed attempt in a course that allows extra attempts and sends a request
- **THEN** the request appears in Responses, and after approval the test can be started once more

### Requirement: Pre-test
When a course requires a pre-assessment, the player SHALL offer it before the first lesson. It SHALL use the same engine with one attempt, record a `pre` attempt, and SHALL NOT block the lessons or affect completion.

#### Scenario: Skip pre-test for now
- **WHEN** the learner opens lesson 1 without taking the pre-test
- **THEN** the lesson plays and the Action Center keeps "Take the pre-test"
