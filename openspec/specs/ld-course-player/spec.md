# ld-course-player Specification

## Purpose
Lets a learner take an e-learning course: watch its video lessons, pass module quizzes, resume where they left off, finish the course and rate it. Their progress becomes the real record the admin screens report on.

## Requirements

### Requirement: Player layout and access
The course player SHALL show:
- the course title and progress;
- the current lesson's video and details;
- an outline of modules, lessons (with done marks), module quizzes and the final test.

Only people enrolled in the course SHALL be able to open it. Anyone else SHALL see "You are not enrolled in this course" with a link to Browse.

#### Scenario: Not enrolled
- **WHEN** a person opens the player for a course they are not enrolled in
- **THEN** the not-enrolled message is shown and no lesson plays

#### Scenario: Small screen
- **WHEN** the player is viewed on a phone-width screen
- **THEN** the outline appears as a collapsible section under the video

### Requirement: Video playback
The player SHALL play:
- uploaded lesson videos from the media store;
- YouTube links as an embedded player;
- other links as a direct video.

When a stored video file is missing, the player SHALL show "Video not available" and still allow the lesson to be marked done.

#### Scenario: Uploaded video
- **WHEN** the learner opens a lesson with an uploaded MP4
- **THEN** the video plays in the page with the native controls

### Requirement: Lesson completion and resume
A lesson SHALL count as done when either:
- the learner has watched at least 90% of an uploaded video; or
- the learner clicks "Mark as done".

The player SHALL save the last lesson and position, and reopen there. The first real action SHALL make the learner's record real: it is no longer changed by the simulator.

#### Scenario: Watch to 90%
- **WHEN** the learner watches an uploaded video past 90%
- **THEN** the lesson is marked done and the course progress increases

#### Scenario: Resume position
- **WHEN** the learner leaves a video at 4:30 and reopens the course
- **THEN** the same lesson opens at 4:30

#### Scenario: Simulator leaves real records alone
- **WHEN** the learner has a real record and the dev simulator advances a week
- **THEN** that record is unchanged

### Requirement: Module quiz
A module with a quiz SHALL let the learner:
- answer its questions;
- see the score against the module's pass mark;
- retry without limit.

The best score SHALL be kept.

#### Scenario: Pass a module quiz
- **WHEN** the learner scores at or above the module's pass mark
- **THEN** the quiz shows Passed in the outline

### Requirement: Course completion
A course SHALL become Completed when all of these hold:
- every lesson is done;
- every module quiz is passed;
- the final test is passed (when required);
- feedback is given (when feedback is mandatory).

Progress % SHALL be lessons done out of all lessons. When a final test is required, lessons count for 90% and passing the test for the last 10%. On completion:
- a certificate SHALL follow the course's certificate rule (issued at once, or sent to the review queue);
- the course's points SHALL be credited.

#### Scenario: Complete with final test
- **WHEN** all lessons and quizzes are done and the learner passes the final test
- **THEN** the course shows Completed and 100%, and the certificate is issued or queued per the course's rule

#### Scenario: Final test locked
- **WHEN** a lesson or module quiz is not done
- **THEN** the final test entry is locked and says what is left

### Requirement: Course feedback
After the last step, the player SHALL ask for a 1–5 star rating and an optional comment. Feedback SHALL be required for completion when the course marks feedback as mandatory. Each course's card SHALL show the average rating and the rating count.

#### Scenario: Mandatory feedback
- **WHEN** the course requires feedback and the learner has passed everything but not rated it
- **THEN** the course stays In progress and the Action Center shows "Give feedback"
