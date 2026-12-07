## Purpose

Gives admins and trainers one place to edit an e-learning course: its details, trainer and people, and its content and final test.

## ADDED Requirements

### Requirement: Content in the editor
Editing an existing e-learning course SHALL offer the steps Course, Trainer, People (when not yet launched), Content, Final test and Launch, each reachable directly. Content SHALL edit modules and lessons (every lesson type, follow-ups, attachments, module quizzes); Final test SHALL edit the final-question bank and show how many of the required questions exist. Content and final-test edits SHALL save as they are made.

#### Scenario: Jump to content
- **WHEN** an admin opens Edit on an e-learning course and picks Content
- **THEN** its modules and lessons show and can be changed there

#### Scenario: Live training
- **WHEN** an admin edits a live training
- **THEN** no Content or Final test step shows

### Requirement: New course
A new e-learning course SHALL be created through Course, Trainer, People and Launch; saving it as a draft SHALL open it in the editor on the Content step.

#### Scenario: Save draft then content
- **WHEN** an admin saves a new course as a draft
- **THEN** the editor opens on that course's Content step

### Requirement: One way in
The Learn panels SHALL NOT list Course Builder. Links that opened the Course Builder for a course SHALL open the editor on its Content step; the old address with a course SHALL redirect there, and without one SHALL redirect to Manage → Courses & Trainings.

#### Scenario: Old link
- **WHEN** someone opens `/learning-development/course-management?course=t-2`
- **THEN** the editor for t-2 opens on the Content step
