# ld-course-content Specification

## Purpose
Lets the trainer or L&D Admin build what learners take in an e-learning course (modules, video lessons, quizzes and the final assessment questions), and stops a course from going live without that content.

## Requirements

### Requirement: Course Management menu and course list
The Learning & Development menu SHALL include "Course Management". It SHALL list every e-learning course as a catalogue card, with search, and show a content summary on each card (modules, lessons and final questions). Opening a card SHALL show that course's builder at `?course=<id>`. Live (instructor-led) trainings SHALL NOT be listed.

#### Scenario: Open a course
- **WHEN** the user opens Course Management and clicks a course card
- **THEN** the builder for that course is shown, with a way back to the list

#### Scenario: Unknown course
- **WHEN** the address has a course id that does not exist or is not e-learning
- **THEN** the page shows "Course not found" and a way back

#### Scenario: Employee role
- **WHEN** the dev simulator acts as Employee
- **THEN** Course Management shows an access message instead of the list

### Requirement: Modules
The builder SHALL let the user add, rename, edit the description of, reorder (move up and move down) and delete modules. A module MAY have a thumbnail image (PNG, JPG or WebP, up to 5 MB). Deleting a module SHALL ask for confirmation and also remove its lessons, its quiz and its stored files.

#### Scenario: Add and order modules
- **WHEN** the user adds modules "Basics" and "Practice", then moves "Practice" up
- **THEN** "Practice" is shown first and numbered 1

#### Scenario: Thumbnail too large
- **WHEN** the user picks a 9 MB image as a thumbnail
- **THEN** it is rejected with "Images up to 5 MB"

### Requirement: Lessons with video
Each module SHALL hold lessons that can be added, edited, reordered and deleted. A lesson SHALL have a title (required), details (plain text) and one video, which is either:
- an uploaded MP4 or WebM file of up to 500 MB, whose duration is read automatically and shown; or
- a link, either a YouTube URL (shown embedded) or a direct `http(s)` video URL.

The video SHALL play in the builder for preview. Uploaded files SHALL still be there after the page is reloaded.

#### Scenario: Upload a video
- **WHEN** the user uploads a 3-minute MP4 to a lesson
- **THEN** the lesson shows the file name, the duration 3:00 and a player
- **AND** after a reload the video still plays

#### Scenario: Invalid link
- **WHEN** the user pastes "not a link" as the video link
- **THEN** it is rejected with "Enter a video URL"

#### Scenario: Wrong file type
- **WHEN** the user uploads a .docx file as a video
- **THEN** it is rejected with "MP4 or WebM only"

### Requirement: Questions
Module quizzes and the final assessment bank SHALL use the same question editor. A question SHALL have:
- a type: single choice, multiple choice or true/false;
- question text (required);
- 2 to 6 options (true/false has exactly the fixed options True and False);
- the correct answer marked;
- marks (a whole number, at least 1).

A single-choice and a true/false question SHALL have exactly one correct option. A multiple-choice question SHALL have at least one. Questions SHALL be addable, editable, reorderable and deletable.

#### Scenario: Single choice needs one answer
- **WHEN** a single-choice question is saved with no option marked correct
- **THEN** it shows "Mark the correct answer" and is not saved

#### Scenario: Switching type to true/false
- **WHEN** the user changes a question's type to true/false
- **THEN** the options become True and False, with no answer marked

### Requirement: Module quiz
Each module MAY have one quiz with a list of questions and a pass mark (1 to 100 percent, default 60). Removing the quiz SHALL ask for confirmation.

#### Scenario: Add a quiz
- **WHEN** the user adds a quiz to a module and writes 3 questions
- **THEN** the module shows "Quiz · 3 questions"

### Requirement: Final assessment bank
Every e-learning course SHALL have one final question bank, used for both the pre-assessment and the final assessment. When the course requires an assessment, the builder SHALL show "N of M questions" against the course's assessment rule.

#### Scenario: Bank short of the rule
- **WHEN** the rule asks for 20 questions and the bank has 12
- **THEN** the builder shows "12 of 20 questions" as incomplete

### Requirement: Content required to publish
An e-learning course SHALL NOT be published until it has at least one module, and the course has at least one lesson with a video. When a pre-assessment or final assessment is required, the final bank SHALL also hold at least the number of questions the rule asks for. "Publish & invite" in the Launch step and "Publish" on the training view SHALL be blocked with a message linking to Course Management. Live trainings are not affected.

#### Scenario: Publish without content
- **WHEN** an e-learning course with no modules reaches Launch
- **THEN** "Publish & invite" is blocked with "Add the course content in Course Management first"

#### Scenario: Publish with content
- **WHEN** the course has a module with a video lesson and, if required, enough final questions
- **THEN** it can be published

### Requirement: Content edits are recorded
Saving content changes SHALL update the course's last-edited time. The course history SHALL record a short entry, for example "Content: added module Basics".

#### Scenario: History entry
- **WHEN** the user adds a lesson "Intro" to module "Basics"
- **THEN** the course history shows "Content: added lesson Intro"
