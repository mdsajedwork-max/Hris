## Purpose

Lets trainers build e-learning modules from lessons of different types, with attachments and a follow-up check after a lesson, and lets learners work through them in order.

## ADDED Requirements

### Requirement: Lesson types
A lesson SHALL be one of: Video (uploaded file or link), Text (written body), Audio (uploaded file or link), Quiz (questions and pass mark), Assignment. A lesson saved before this change SHALL be treated as Video. The learner's player SHALL show the body for the type: the video player, the text, the audio player, the quiz, or the assignment brief with its answer form.

#### Scenario: Text lesson
- **WHEN** a learner opens a Text lesson
- **THEN** its text shows with a Mark as read button, and no video area

#### Scenario: Existing course
- **WHEN** a learner opens a course built before this change
- **THEN** every lesson plays as a video as before

### Requirement: Lesson done
A Video or Audio lesson SHALL be done when marked done or once 90% of an uploaded file has played; a Text lesson when marked read; a Quiz lesson when taken (passed when Must pass); an Assignment lesson when submitted.

#### Scenario: Audio played
- **WHEN** a learner plays 90% of an uploaded audio lesson
- **THEN** the lesson is marked done

### Requirement: Attachments
A trainer SHALL be able to attach files and links to any lesson. When a lesson has attachments, the player SHALL show a **Resources** button with the count; it SHALL open a right-side drawer listing each attachment with its name, type and size, with Download for files and Open for links. Without attachments the button SHALL NOT show.

#### Scenario: Download a note
- **WHEN** a learner opens Resources on a lesson with a PDF attached and clicks Download
- **THEN** the PDF downloads

### Requirement: Follow-up after a lesson
A trainer SHALL be able to add one follow-up to a Video, Text or Audio lesson: a Quiz, a Test or an Assignment, marked **Must pass** or **Taking it is enough**. The player SHALL show its button ("Take the quiz", "Take the test", "Open assignment") locked with "Finish the lesson first" until the lesson is done, then enabled. The outline SHALL show the follow-up as a row under its lesson.

#### Scenario: Locked until done
- **WHEN** a learner has not finished a video that has a quiz follow-up
- **THEN** "Take the quiz" is disabled with "Finish the lesson first"

#### Scenario: Unlocked
- **WHEN** the learner marks the video done
- **THEN** "Take the quiz" is enabled and opens the quiz

### Requirement: Moving on
A lesson's checks SHALL be satisfied when its follow-up (or, for a Quiz or Assignment lesson, the lesson itself) is taken, and, when Must pass, passed; a submitted assignment SHALL count as taken. Until satisfied, Next and every later lesson in the outline SHALL be locked, showing what is needed. Quizzes and tests SHALL allow retries and keep the best score.

#### Scenario: Must pass, failed
- **WHEN** a learner scores 50% on a Must-pass quiz with a 70% pass mark
- **THEN** Next stays locked and the quiz offers a retry

#### Scenario: Taking it is enough
- **WHEN** a learner scores 50% on a quiz marked Taking it is enough
- **THEN** Next unlocks and the score is recorded

#### Scenario: Assignment submitted
- **WHEN** a learner submits a Must-pass assignment
- **THEN** Next unlocks while it waits to be graded

### Requirement: Course progress
Course progress SHALL count each lesson and each follow-up as a step; a step counts when done and, when Must pass, passed. A Must-pass assignment SHALL count only once graded as passed. The final test SHALL open only when every step counts.

#### Scenario: Waiting for grading
- **WHEN** all lessons are done and one Must-pass assignment is submitted but not graded
- **THEN** progress is below 100% and the final test stays locked

### Requirement: Building lessons
In the Course Builder (Manage and Teach), adding or editing a lesson SHALL offer the type and its fields (video or audio file/link, text body, quiz questions with pass mark, assignment brief), an Attachments section (add file, add link, remove), and an "After this lesson" section (Nothing, Quiz, Test, Assignment, with Must pass / Taking it is enough and its questions or brief). The module's lesson list SHALL show each lesson's type icon, attachment count and follow-up.

#### Scenario: Trainer adds a follow-up
- **WHEN** a trainer edits a video lesson, picks Quiz under After this lesson, adds 5 questions, sets Must pass and saves
- **THEN** the module list shows the lesson with "Quiz · 5 Q · must pass"
