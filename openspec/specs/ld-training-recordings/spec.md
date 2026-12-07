# ld-training-recordings Specification

## Purpose
Lets an instructor-led training keep recording links for its sessions, lets trainers and admins add them after the sessions end, restricts deleting them to admins, and shows learners their finished trainings with the recordings they may watch.

## Requirements

### Requirement: Recordings on a training
An instructor-led training SHALL hold zero or more recordings. Each recording SHALL have a title, an http(s) link, the session it belongs to, who added it and when. A training MAY have several recordings for the same session.

#### Scenario: Several recordings
- **WHEN** a trainer adds two recordings to session 1
- **THEN** both are listed on the training, in the order added

#### Scenario: Invalid link
- **WHEN** a recording is saved with a link that is not http(s)
- **THEN** saving is refused with the error on that recording

### Requirement: Recording after the session ends
A recording SHALL be added only for a session that has ended. Online and in-person sessions SHALL both accept recordings. A recording for an in-person session SHALL be optional; a session without recordings is valid.

#### Scenario: Session not yet ended
- **WHEN** a trainer tries to add a recording to a session that has not ended
- **THEN** the add is refused and the session shows when recordings can be added

#### Scenario: In-person session with a recording
- **WHEN** session 1 is In person and its recording is added after it ends
- **THEN** the recording is listed for that session

### Requirement: Who can add and delete recordings
The training's internal trainer and L&D admins SHALL be able to add recordings. Only L&D admins SHALL be able to delete a recording. An external trainer SHALL NOT be able to add or delete recordings.

#### Scenario: Trainer adds
- **WHEN** the internal trainer of a training adds a recording to an ended session
- **THEN** the recording is saved

#### Scenario: Trainer tries to delete
- **WHEN** the internal trainer tries to delete a recording
- **THEN** the delete is not offered and is refused if attempted

#### Scenario: Admin deletes
- **WHEN** an L&D admin deletes a recording
- **THEN** the recording is removed from the training and from every learner's view

### Requirement: Who can watch a recording
Enrolled employees of a training SHALL be able to watch its recordings. An admin MAY invite a person who is not enrolled to watch a specific recording; that person SHALL see only that recording.

#### Scenario: Enrolled employee
- **WHEN** an enrolled employee opens a finished training
- **THEN** its recordings are listed with a Watch action

#### Scenario: Invited non-enrolled person
- **WHEN** an admin invites a person who is not enrolled to a recording
- **THEN** that person sees the recording in their Past trainings, and no other recording of that training

#### Scenario: Not enrolled, not invited
- **WHEN** a person who is neither enrolled nor invited opens the training's recordings
- **THEN** no recordings are shown

### Requirement: Past trainings on the learner dashboard
The learner dashboard SHALL show a Past trainings section listing the person's live trainings whose sessions have all ended and that have at least one recording the person may watch. Each item SHALL show the title, its recordings and the Watch action. A training whose sessions are all over SHALL leave Your trainings and appear in Past trainings.

#### Scenario: Finished training with a recording
- **WHEN** all sessions of a training the person is enrolled in have ended and a recording exists
- **THEN** the training appears in Past trainings with its recording

#### Scenario: Finished training without recordings
- **WHEN** all sessions have ended and no recording exists
- **THEN** the training does not appear in Past trainings

### Requirement: Watching a recording
Watch SHALL open the recording's link. The link SHALL be opened as stored and SHALL NOT be copied into any other text by the platform.

#### Scenario: Watch
- **WHEN** a learner selects Watch on a recording
- **THEN** the recording's link opens in a new tab
