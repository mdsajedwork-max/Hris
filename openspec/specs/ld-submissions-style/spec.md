# ld-submissions-style Specification

## Purpose
TBD - created by archiving change ld-submissions-style. Update Purpose after archive.

## Requirements

### Requirement: Submissions in the Learn style
Teach › Submissions SHALL use the Learn main tabs (Waiting, Graded with icon and count) flush under the hero, a flush hairline list with alternating rows and status chips, and an opened submission laid out as flush hairline sections with a flush grading bar of square buttons.

#### Scenario: Open a waiting submission
- **WHEN** the trainer opens a waiting submission
- **THEN** they see a title band with the learner and a "Waiting for grading" chip, the brief, the answer, and a grading bar with Marks, Feedback, Pass, Fail and Return to change

#### Scenario: Graded result
- **WHEN** the trainer opens a graded submission
- **THEN** a green (passed) or red (failed, returned) band shows the result with marks

### Requirement: Grading focus and flow
The waiting list SHALL be oldest first and show how long each answer has waited. An opened submission SHALL put the answer first: a compact header, the brief folded into one line (open to read), the answer in larger text, then grading. Marks SHALL show the pass mark and a live verdict; the decision bar SHALL stay at the bottom of the screen, with Pass and Fail disabled until marks are entered and the one the marks suggest drawn as the main button. While grading the queue, the page SHALL show the position ("2 of 5 waiting") with previous and next, and after a decision SHALL open the next waiting submission.

#### Scenario: Marks suggest the verdict
- **WHEN** the trainer enters 8 on a brief with pass mark 6
- **THEN** the marks show "Pass mark reached" and Pass is the main button

#### Scenario: Next in queue
- **WHEN** the trainer passes a submission and others are waiting
- **THEN** the next waiting submission opens
