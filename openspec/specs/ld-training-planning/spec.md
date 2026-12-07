# ld-training-planning Specification

## Purpose
Lets L&D Admins and Trainers build the training catalogue: they author e-learning courses and instructor-led trainings, classify them, set assessment rules, plan sessions with facilitators, and manage each item's publication lifecycle (FDD-02 §4.1, §4.2, FR-4.1, FR-6.1, FR-6.2).

## Requirements

### Requirement: Training Desk overview
The Create / Plan Training sub-menu SHALL open a Training Desk that uses the offboarding desk layout:
- a hero with the title, one line of description, and headline figures for Total, Published, Draft, Pending, and Upcoming sessions (next 30 days);
- an amber "Needs attention" panel;
- status tab chips (All, Draft, Pending, Published, Archived);
- search and filters;
- a grid of training cards.

#### Scenario: Desk loads with seeded catalogue
- **WHEN** the user opens `/learning-development/create-plan-training`
- **THEN** the hero figures match the catalogue
- **AND** cards show each training's title, code, kind (E-learning / Instructor-led), category, status badge, duration, and mandatory/optional flag

#### Scenario: Filter and search
- **WHEN** the user picks the "Draft" chip, picks a category, picks a kind, and types part of a title or code
- **THEN** only trainings that match all of these are shown
- **AND** an empty-state message appears if none match

#### Scenario: Needs attention items
- **WHEN** trainings are Pending review, or Drafts are missing required fields, or an instructor-led session in the next 14 days has no facilitator
- **THEN** each one appears in the amber panel with an action that opens that training

### Requirement: Create training as a stepped form
The system SHALL provide a Create training page styled like the offboarding "Create an exit" page: a hero card, a stepper, and a live summary panel. The steps are Basics, Details, Rules (e-learning) or Sessions (instructor-led), and Review. The first step SHALL ask for the kind: E-learning course or Instructor-led training.

#### Scenario: Step validation blocks progress
- **WHEN** the user presses Next while a required field in the current step is empty or invalid
- **THEN** the form stays on that step and shows a message on each invalid field

#### Scenario: Save as draft or submit
- **WHEN** the user finishes Review and chooses "Save as draft" or "Submit for review"
- **THEN** the training is created with status Draft or Pending
- **AND** the page shows a confirmation with a link to the new training on the desk

#### Scenario: Leaving with unsaved input
- **WHEN** the user goes back to the desk after entering data
- **THEN** the system asks for confirmation before the input is discarded

### Requirement: E-learning course fields
An e-learning course SHALL capture:
- title, required;
- code, auto-generated as `CRS-<yyyy>-<nnn>` and editable, unique;
- short description, required, at most 200 characters;
- long description;
- banner image, optional, preview only;
- category, required, and sub-category, which must belong to the chosen category;
- duration in hours, more than 0;
- language;
- difficulty (Beginner, Intermediate, Advanced);
- serial number;
- Mandatory or Optional;
- flags: certificate required, feedback mandatory, pre-assessment required, final assessment required;
- visibility: Public, Selected Organizations (at least one chosen), or Private (exactly one organization);
- a notification email template with subject and body, pre-filled from a default.

#### Scenario: Duplicate code rejected
- **WHEN** the user edits the code to one that another training already uses
- **THEN** the field shows "Code already in use" and saving is blocked

#### Scenario: Sub-category follows category
- **WHEN** the user changes the category
- **THEN** the sub-category is cleared, and only sub-categories of the new category are offered

#### Scenario: Selected-organization visibility
- **WHEN** visibility is Selected Organizations and no organization is chosen
- **THEN** the step cannot be completed

### Requirement: Assessment rules at authoring time
When pre-assessment or final assessment is required, an e-learning course SHALL capture:
- assessment type (on completion of all lessons, or after each module);
- number of questions, at least 1;
- full mark, more than 0;
- pass mark, 1 to 100 percent;
- time limit in minutes, more than 0;
- maximum attempts, at least 1;
- whether extra attempts can be requested;
- whether correct answers are shown after submission.

When neither assessment is required, these fields SHALL be hidden and not stored.

#### Scenario: Assessment rules appear with the flag
- **WHEN** the user turns on "Final assessment required"
- **THEN** the assessment rule fields appear and become required

#### Scenario: Pass mark out of range
- **WHEN** the pass mark is outside 1 to 100
- **THEN** the field is invalid and the step cannot be completed

### Requirement: Instructor-led training fields and session plan
An instructor-led training SHALL capture:
- name;
- category and sub-category;
- training type (In-house or Public);
- target audience;
- number of sessions, at least 1;
- session duration in hours, more than 0;
- certification type (Certified or Non-certified);
- a "What you will learn" description;
- Mandatory or Optional.

It SHALL also hold a session plan with one row per planned session. Each row has a date, a start time, a venue or link, and a facilitator. Only active facilitators can be chosen.

#### Scenario: Session rows follow the session count
- **WHEN** the user sets the number of sessions to N
- **THEN** the session plan shows N rows, keeping rows already entered

#### Scenario: Total hours are derived
- **WHEN** session count and duration are set
- **THEN** the summary shows total training hours = sessions times duration

#### Scenario: Submitting needs a facilitator per session
- **WHEN** the user submits for review and any session has no date or no facilitator
- **THEN** submission is blocked and the empty rows are marked
- **AND** "Save as draft" is still allowed

### Requirement: Training lifecycle and edit history
Each training SHALL have one status: Draft, Pending, Published, or Archived. Allowed changes:
- Draft to Pending;
- Pending to Published, or back to Draft;
- Published to Archived;
- Archived to Draft.

Every create, edit, and status change SHALL be recorded with the actor, the date and time, and a short description. The latest uploader and last-modified date are shown on the training.

#### Scenario: Publish a pending training
- **WHEN** the user publishes a Pending training
- **THEN** its status becomes Published and a history entry is added

#### Scenario: Disallowed transition
- **WHEN** a training is Draft
- **THEN** no "Publish" or "Archive" action is offered

#### Scenario: Editing a published training
- **WHEN** the user saves edits to a Published training
- **THEN** the edits are kept, the status stays Published, and a history entry lists the changed fields

### Requirement: View, edit, and duplicate a training
The desk SHALL open a training in place through the `?training=<id>` query. The opened training shows all of its fields, its session plan or assessment rules, its status actions, and its history. It SHALL offer Edit, which reuses the stepped form pre-filled, and Duplicate, which creates a new Draft with a new code and " (copy)" added to the title.

#### Scenario: Deep link
- **WHEN** the user opens the desk URL with `?training=<id>` for an existing training
- **THEN** that training is shown, with a Back action that returns to the grid

#### Scenario: Unknown id
- **WHEN** the id does not exist
- **THEN** the desk shows a "Training not found" message and a way back to the grid

### Requirement: Categories and sub-categories
The desk SHALL provide a settings view where users create, rename, activate or deactivate, and delete categories and sub-categories. Inactive categories SHALL NOT be offered for new trainings. A category or sub-category that a training uses SHALL NOT be deletable.

#### Scenario: Delete in-use category blocked
- **WHEN** the user tries to delete a category that any training uses
- **THEN** deletion is refused, with a message giving the number of trainings that use it

#### Scenario: Duplicate name rejected
- **WHEN** the user creates a category whose name matches an existing one (case-insensitive)
- **THEN** creation is blocked

### Requirement: Facilitator directory
The desk SHALL provide a facilitator directory. Each facilitator has:
- name;
- Internal or External;
- designation;
- organization;
- phone and email;
- area of expertise;
- Active or Inactive status.

Users can add, edit, and activate or deactivate facilitators. A facilitator assigned to any session SHALL NOT be deletable.

#### Scenario: Inactive facilitator hidden from planning
- **WHEN** a facilitator is set to Inactive
- **THEN** they are not offered in new session rows
- **AND** existing sessions keep showing them, marked "Inactive"

#### Scenario: Invalid email
- **WHEN** the email is not a valid address
- **THEN** the facilitator cannot be saved

### Requirement: Persistence across reloads
The catalogue, categories, facilitators, and history SHALL persist across page reloads in the browser. They are seeded with sample data on first load. If stored data is missing or corrupt, the system SHALL fall back to the seed instead of failing.

#### Scenario: Reload keeps data
- **WHEN** the user creates a training and reloads the page
- **THEN** the training is still listed

#### Scenario: Corrupt storage
- **WHEN** the stored data cannot be parsed
- **THEN** the desk loads with the seed data
