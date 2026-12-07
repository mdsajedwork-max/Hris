## Purpose

Defines how a session of an instructor-led training records where it happens, how a training sets delivery for all its sessions, and what must be true before a training is published. Replaces the session-delivery requirements of `ld-training-delivery`.

## ADDED Requirements

### Requirement: One location per session
Every session SHALL hold exactly one location: an in-person venue, or an online meeting link. A session SHALL NOT store a venue and a link at the same time. Changing a session's delivery SHALL clear the location of the other kind.

#### Scenario: Switch to online
- **WHEN** a session with venue "Training Room 1" is set to Online and a link is entered
- **THEN** the session stores the link only, and no venue

#### Scenario: Switch back to in person
- **WHEN** an online session with a link is set to In person and a venue is entered
- **THEN** the session stores the venue only, and no link

### Requirement: Old sessions keep their meaning
Sessions saved before this change SHALL read as in person with their existing venue text. A session saved with both a venue and a link before this change SHALL read by its mode: in person shows the venue, online shows the link.

#### Scenario: Old in-person session
- **WHEN** a session saved before this change has no mode and venue "Factory Training Hall"
- **THEN** it reads as in person at "Factory Training Hall"

#### Scenario: Old session with stale venue
- **WHEN** a session saved before this change has mode "online", a link, and a leftover venue
- **THEN** it reads as online with its link, and the leftover venue is not shown

### Requirement: Delivery for all sessions
The Sessions step SHALL offer a "Delivery for all sessions" choice (In person or Online). Each session SHALL follow that choice unless the admin overrides it for that session. An override SHALL be shown on its row. Changing the all-sessions choice SHALL NOT change a session that has an override.

#### Scenario: Whole training online
- **WHEN** the admin sets Delivery for all sessions to Online and enters one link per session
- **THEN** every session is online

#### Scenario: One session in person
- **WHEN** the admin overrides session 2 to In person in an otherwise online training
- **THEN** session 2 shows its own venue field and the other sessions keep their links

#### Scenario: Override survives a change to all sessions
- **WHEN** the default is In person, session 2 is overridden to Online, and the admin sets Delivery for all sessions to Online and then back to In person
- **THEN** session 2 stays Online

### Requirement: Publishing needs a place for every session
A training SHALL NOT be published while any in-person session has no venue, or any online session has no valid http(s) link. Saving a draft SHALL be allowed with either missing. The error SHALL appear on the session's row.

#### Scenario: In-person venue missing at publish
- **WHEN** the admin publishes a training with session 1 in person and no venue
- **THEN** publishing is refused with the error on session 1's venue field

#### Scenario: Draft with missing venue
- **WHEN** the admin saves a draft with session 1 in person and no venue
- **THEN** the draft is saved

#### Scenario: Online link missing at publish
- **WHEN** the admin publishes a training with session 2 online and no link
- **THEN** publishing is refused with the error on session 2's link field

### Requirement: One place shown everywhere
Every screen and message that shows a session's place SHALL show the place from its single location: the venue for in person, "Online" with the link for online, or "Venue to be confirmed" when an in-person venue is empty. This covers the Trainings overview, the training view, the learner dashboard and notices, the Schedule, the course player, and invitation emails.

#### Scenario: Overview of an online session
- **WHEN** the Trainings overview lists an online session
- **THEN** it shows "Online", not a venue

#### Scenario: Learner notice
- **WHEN** a learner's next session is online
- **THEN** the notice shows the session's date and time, and no venue

### Requirement: Delivery control
The delivery choice SHALL be a radio group operable with the keyboard: arrow keys move the selection, and the selected option is announced. The venue field and the link field SHALL occupy the same position in the session row, so switching delivery does not move the other controls.

#### Scenario: Keyboard
- **WHEN** focus is on the delivery radio group and the admin presses the right arrow key
- **THEN** the selection moves to the next option

### Requirement: Wizard save keeps the location
Saving the Trainings wizard SHALL save each session's single location. Saving SHALL NOT drop a session's recordings or its history.

#### Scenario: Edit a launched training
- **WHEN** the admin edits a live training's session 1 venue and saves
- **THEN** the venue changes, and the training's recordings and history are kept
