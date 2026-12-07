## Purpose

Gives learners a course page for each e-learning course: what it is, their progress and its modules, from which they continue or open any lesson, quiz or test.

## ADDED Requirements

### Requirement: Course overview first
Opening an e-learning course with no `lesson`, `quiz` or `step` in the address SHALL show the course overview, not a video. The overview SHALL show the cover, title, category, difficulty, total hours, trainer when set, the due or completed date, one progress bar with the percent and "N of M lessons", the description, and a primary button: **Start course** when no lesson is done, **Continue: <next lesson>** while in progress, **Review course** when completed.

#### Scenario: Card opens overview
- **WHEN** a learner clicks a course card on Courses & Trainings
- **THEN** the course overview shows and no video plays

#### Scenario: Continue
- **WHEN** a learner who finished 4 of 10 lessons clicks Continue on the overview
- **THEN** the player opens on the 5th lesson (the next not done)

### Requirement: Module list
The overview SHALL list the modules in order, each expandable, showing its done count, its lessons with a done mark, and its module quiz with pass mark or best score. Pre-test (when the course has one), final test (locked with what is left, or its state) and feedback SHALL be listed after the modules. Clicking a lesson, quiz, test or feedback SHALL open it.

#### Scenario: Open a lesson from the list
- **WHEN** a learner expands Module 2 and clicks its first lesson
- **THEN** the player opens on that lesson

### Requirement: Player with module list
The player SHALL show the lesson video, its title and details, Mark as done, Previous / Next, a **Back to course** link to the overview, and the same module list beside the video, collapsible, highlighting the current lesson. The course page SHALL NOT show the hero figures or the amber side panel.

#### Scenario: Back to course
- **WHEN** a learner in the player clicks Back to course
- **THEN** the overview shows with updated progress

#### Scenario: Old lesson link
- **WHEN** a learner opens `courses/<id>?lesson=<lesson id>`
- **THEN** the player opens on that lesson

### Requirement: Live trainings unchanged
Opening a live training SHALL show its sessions page as before.

#### Scenario: Live training
- **WHEN** a learner opens a live training
- **THEN** its sessions, attendance and recordings show as before
