# ld-recordings-help Specification

## Purpose
Gives learners sample recordings of past training sessions to try, and a separate help page that explains where recordings are and how to watch them.

## Requirements

### Requirement: Sample recordings
The sample data SHALL include:
- recordings on most held sessions of the sample live trainings, with Zoom, Teams and YouTube links;
- at least one held session with no recording;
- at least one recording that only invited people can watch.

#### Scenario: Past training with recordings
- **WHEN** an enrolled learner opens a past sample training
- **THEN** its held sessions show Watch buttons for their recordings, and at least one sample training has a held session with none

### Requirement: How to watch recordings page
There SHALL be a page at `/learning-development/learn/recordings-help`, open to every role and not listed in the menu. It SHALL cover:
- where recordings are found (Courses & Trainings, then Trainings, then Past, then the training; also the dashboard's Past trainings);
- who can watch them (people enrolled in the training, or invited by L&D);
- that Watch opens the recording in a new tab;
- how Zoom, Teams and YouTube links behave, including a sign-in prompt;
- what to do if a link does not open;
- when a recording appears after its session;
- who to contact when one is missing.

It SHALL link back to Courses & Trainings.

#### Scenario: Open the help page
- **WHEN** an employee opens `/learning-development/learn/recordings-help`
- **THEN** the guide shows in the L&D page frame with a link to Courses & Trainings

### Requirement: Help links next to recordings
Wherever a learner sees Watch for a recording, there SHALL be a "How to watch?" link to the help page. This covers the past training card on Courses & Trainings and on the dashboard, and the sessions on the training page.

#### Scenario: From a past training card
- **WHEN** a learner clicks "How to watch?" on a past training card
- **THEN** the help page opens
