# ld-invitations Specification

## Purpose
Keeps a record of every training invitation sent (who, when, mandatory or optional, and the exact email), and lets L&D remind people who have not started (FDD-02 FR-1.4, FR-3.2, Workflow 5.1 step 3).

## Requirements

### Requirement: Invitation batch on every send
The system SHALL create one invitation batch whenever people are invited:
- when a training is published with participants (Publish & invite, or Publish from the desk);
- when people are added to a live training through Add people.

A batch SHALL hold:
- the training;
- Mandatory or Optional as it was at that moment;
- the date and time sent;
- the recipient employee IDs;
- the email subject and body template as it was at that moment;
- an empty reminder list.

Later edits to the training SHALL NOT change existing batches.

#### Scenario: Launch creates a batch
- **WHEN** a mandatory training is published with 24 people
- **THEN** one batch exists with 24 recipients, marked Mandatory, dated now

#### Scenario: Add people creates a second batch
- **WHEN** 5 people are added to that training later
- **THEN** a second batch with those 5 recipients exists, and the first is unchanged

#### Scenario: Snapshot
- **WHEN** the training's email subject is edited after the launch
- **THEN** the first batch still shows the old subject

### Requirement: Email template for live trainings
Instructor-led trainings SHALL have an email subject and body in the Course step, pre-filled with a default that lists the sessions. Placeholders SHALL be replaced when rendered:
- `{{name}}`: employee name;
- `{{course}}`: training title;
- `{{start}}` and `{{due}}`: start and finish dates;
- `{{sessions}}`: one line per session with date, time and venue (live trainings only; empty for e-learning).

Unknown placeholders SHALL be left as written.

#### Scenario: Sessions placeholder
- **WHEN** a live training with 2 sessions renders `{{sessions}}`
- **THEN** the text has two lines, each with the date, start time and venue

### Requirement: Invitations outbox
The Invitations sub-menu SHALL show:
- hero figures: invitations sent (recipients across all batches), mandatory, optional, reminders sent, and recipients not started yet;
- a "Needs attention" panel listing batches whose recipients were invited 14 or more days ago and have not started, and live trainings with a session in the next 7 days whose participants include people who have not started;
- All / Mandatory / Optional filters and a search by training title;
- the batches newest first, each with the training, kind, Mandatory or Optional, date sent, recipient count, how many started and not started, and reminders sent.

Only L&D Admin and Trainer SHALL see it.

#### Scenario: Filter optional
- **WHEN** the user picks Optional
- **THEN** only batches sent as Optional are listed

#### Scenario: Attention for slow starters
- **WHEN** a batch was sent 20 days ago and 6 of its recipients have not started
- **THEN** it appears in "Needs attention" as "6 not started after 20 days"

### Requirement: Batch detail and email preview
Opening a batch (`?batch=<id>`) SHALL show:
- the email rendered for one recipient, with all placeholders filled; the user can switch which recipient it is rendered for;
- the recipients with department, learning status (Not started, In progress, Completed) and the number of reminders each has received;
- the batch's reminder history.

#### Scenario: Preview for another person
- **WHEN** the user picks Mitu Das in the preview
- **THEN** the email reads "Dear Mitu Das" with the training's dates filled in

### Requirement: Manual reminders
A batch with recipients who have not started SHALL offer "Send reminder to the N not started". Sending SHALL record a reminder (date, recipient IDs) on the batch. That is reflected in each recipient's reminder count, the hero figures and the training's history ("Reminded N people"). It SHALL be disabled when everyone has started.

#### Scenario: Send reminder
- **WHEN** 6 recipients have not started and the user sends a reminder
- **THEN** those 6 show 1 reminder each, and the training history records "Reminded 6 people"

### Requirement: Existing launches are backfilled
When invitation data is first created, every training that is already published or archived with participants SHALL get one batch dated at its launch (the history entry "Invited N people", or its last update when there is none), sent to its current participants, with its current mandatory flag and template.

#### Scenario: Seeded trainings appear
- **WHEN** the Invitations page opens on fresh sample data
- **THEN** each launched sample training with people has one batch
