## Purpose

Shows an L&D admin an opened training in the same layout as the learner course page: a header card with the cover, details and actions, then the course's content, learners, rules and history.

## ADDED Requirements

### Requirement: Header card
An opened training SHALL start with a card holding the cover image, category and code, title, chips for type, status and mandatory or optional, one line of facts (total hours, trainer, dates, people enrolled or picked), the description under "About this course", and the actions allowed in its status. The page SHALL NOT repeat the description or the banner elsewhere, nor show a separate facts grid.

#### Scenario: Published course
- **WHEN** an admin opens a published e-learning course
- **THEN** the card shows its cover, title, the Published chip, its hours, trainer, dates and enrolled count, its description, and Edit, Duplicate, New batch and Add people

### Requirement: Course content
An e-learning course SHALL show its content as one read-only outline panel: each module with its lessons, each lesson's type icon and title, its follow-up (quiz, test or assignment, and whether it must be passed), its number of attachments, and the module quiz. A live training SHALL show its session plan (date, time, place or online) in the same panel style, with recordings below.

#### Scenario: Lesson with follow-up
- **WHEN** a lesson is a video with a must-pass quiz after it and two attachments
- **THEN** its row shows a video icon, the title, "Quiz · must pass" and "2 files"

### Requirement: Rules, email and history
Assessment rules and the notification email SHALL show side by side as cards. History SHALL be collapsed, showing the latest change and a "Show N changes" control to expand it.

#### Scenario: Expand history
- **WHEN** the admin clicks Show 12 changes
- **THEN** every history entry lists, newest first
