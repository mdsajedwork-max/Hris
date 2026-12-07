# ld-result-verification Specification

## Purpose
Lets the L&D Admin require that final-test results are checked before they reach the learner record, so certificates and points only follow verified results.

## Requirements

### Requirement: Verification setting
An e-learning course SHALL have a "Verify results before release" setting in its rules. It SHALL be off by default. When it is off, results SHALL be released at once.

#### Scenario: Off by default
- **WHEN** a new course is created
- **THEN** results are released on submit without review

### Requirement: Pending result
When verification is on, a submitted final attempt SHALL show the learner "Submitted, result pending review" without a score. Completion, certificate and points SHALL wait for verification.

#### Scenario: Learner waits
- **WHEN** a learner submits the final test of a course that verifies results
- **THEN** the learner sees the pending message and the course stays In progress

### Requirement: Verification queue
The admin Overview Assessments tab SHALL show a "To verify" queue of pending final attempts: learner, course, submitted time and score. Opening an attempt SHALL show each question with the learner's answer and the correct options, read-only. The admin SHALL be able to:
- **Verify:** the result is released and its effects follow;
- **Return** with a reason: the attempt is voided and the attempt is given back.

Each decision SHALL be recorded in the course history with the actor and time.

#### Scenario: Verify
- **WHEN** the admin verifies a passing attempt
- **THEN** the learner sees the score and Passed, and the course completes if nothing else is left

#### Scenario: Return
- **WHEN** the admin returns an attempt with a reason
- **THEN** the learner sees the reason and can take the test again without losing an attempt
