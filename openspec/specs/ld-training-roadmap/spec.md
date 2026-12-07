# ld-training-roadmap Specification

## Purpose
Takes a training from idea to enrolled people in one short linear path (Course, Trainer, People, Launch) with as little UI as possible: one main control per step and defaults instead of options.

## Requirements

### Requirement: Four-step linear flow
Creating or editing a training SHALL use four steps in a fixed order: Course, Trainer, People, Launch. The user SHALL NOT reach a later step until the earlier steps are valid, and MAY go back to any earlier step. "Save as draft" SHALL be available on every step once the course has a title, a kind and a unique code.

#### Scenario: Cannot skip ahead
- **WHEN** the Course step has an invalid field and the user presses Continue
- **THEN** the flow stays on Course and marks the invalid fields

#### Scenario: Draft from any step
- **WHEN** the user is on the People step and chooses "Save as draft"
- **THEN** the training is saved as Draft with its trainer and the people picked so far

### Requirement: Course step on one page
The Course step SHALL show every course field on one page, in plain sections:
- Basics: kind, title, code, category, sub-category, mandatory or optional.
- For an e-learning course: description, requirements, visibility, email, and assessment rules (assessment rules appear only when an assessment is required).
- For an instructor-led training: the outline and the session rows (date, time, venue).

All validation from the existing course fields still applies.

#### Scenario: Kind switches the sections
- **WHEN** the user picks "Instructor-led training"
- **THEN** the e-learning sections are hidden, and the outline and session rows appear

### Requirement: Trainer step with one search box
The Trainer step SHALL offer one search box that matches employees from any department by name, employee ID or department. A link "Add outside trainer" SHALL reveal three fields (name, organization, email) for an external trainer. Exactly one trainer SHALL be chosen. For an instructor-led training, that trainer delivers every session.

#### Scenario: Pick an internal trainer
- **WHEN** the user types "farh" and picks Farhana Haque (L&D)
- **THEN** she becomes the trainer, shown with her department and designation

#### Scenario: Add an outside trainer
- **WHEN** the user adds an outside trainer with a valid email
- **THEN** that trainer is chosen and saved to the external trainer list for reuse

#### Scenario: Trainer required to continue
- **WHEN** no trainer is chosen and the user presses Continue
- **THEN** the flow stays on Trainer with the message "Choose a trainer"

### Requirement: People step with three tabs and bulk upload
The People step SHALL offer three tabs:
- **Individuals:** search by employee ID or name; each pick is listed with a remove action.
- **Department:** one checkbox per department, with its headcount.
- **Employee type:** one checkbox per employment type (Permanent, Contractual, Probation, Intern), with its headcount.

A **Bulk upload** area SHALL be available under every tab. It accepts a CSV of employee IDs (chosen or dropped), and a pasted list of IDs in the Individuals search also counts as bulk. IDs that are not recognised SHALL be reported and not added.

The participant set SHALL be the union of all picks across tabs, with no duplicates, minus anyone the user unticks in the participant list. A live count SHALL show its size. One start date and one finish date SHALL apply to everyone.

#### Scenario: Department plus individual, no duplicates
- **WHEN** the user ticks the Sales department (12 people) and picks Rahim, who is in Sales, under Individuals
- **THEN** the count shows 12

#### Scenario: Bulk with unknown IDs
- **WHEN** the user uploads a CSV with 40 IDs and 3 of them are not in the employee master
- **THEN** a bulk pick "37 from <file>" is added and the message "3 IDs not found" lists those 3

#### Scenario: Untick one person
- **WHEN** the user unticks one person in the list
- **THEN** the count drops by 1, and that person stays out even if another pick matches them

#### Scenario: Mandatory needs people
- **WHEN** the training is mandatory and the participant set is empty
- **THEN** "Publish & invite" is blocked with "Add at least one person"
- **AND** an optional training may publish with nobody

#### Scenario: Dates
- **WHEN** people are picked and the start or finish date is empty, or the finish date is before the start date or in the past
- **THEN** the step cannot be completed

### Requirement: Launch step
The Launch step SHALL show one summary: title, kind, mandatory or optional, start and finish dates, trainer, and participant count. It SHALL offer "Save as draft" and "Publish & invite". Publishing SHALL set the status to Published, store the participant list as fixed employee IDs, record "Invited N people" in the history, and play the existing hero submit animation.

#### Scenario: Publish and invite
- **WHEN** the user chooses "Publish & invite" with 142 people
- **THEN** the training is Published with 142 participants
- **AND** its history shows "Invited 142 people"

#### Scenario: Fixed list
- **WHEN** an employee joins the Sales department after launch
- **THEN** they are not added to an already launched training

### Requirement: Trainer and people on the training view
The training view SHALL show the trainer, the participant count and the start and finish dates among its facts, and list the participants. It SHALL offer "Add people", which opens only the People step. Saving there adds the new people (no duplicates) and records "Added N people" in the history.

#### Scenario: Add people after launch
- **WHEN** the user adds 5 new people to a Published training
- **THEN** the count rises by 5, the status stays Published, and the history records the addition

### Requirement: External trainer list
Settings SHALL list external trainers (name, organization, email, active) under "Trainers", with add, edit, activate and deactivate. A trainer assigned to any training SHALL NOT be deletable. Internal trainers SHALL NOT be listed there; they come from the employee master.

#### Scenario: Inactive external trainer
- **WHEN** an external trainer is deactivated
- **THEN** they no longer appear in the Trainer search
- **AND** trainings already using them still show them, marked "Inactive"

### Requirement: Redundant menu items hidden
The "Assign Training" and "Enrolment / Assignment" items SHALL NOT appear in the Learning & Development menu.

#### Scenario: Menu
- **WHEN** the user opens the Learning & Development menu
- **THEN** neither item is listed
