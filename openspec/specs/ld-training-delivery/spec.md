# ld-training-delivery Specification

## Purpose
Lets each instructor-led training session be delivered in person or online, and shows learners on their dashboard which trainings are assigned to them, when the next session is, and how to attend or join it.

## Requirements

### Requirement: Session delivery mode
Every session of an instructor-led training SHALL have a delivery mode:
- **In person:** has a venue.
- **Online:** has a meeting link, an http(s) URL.

A training MAY mix modes across its sessions. Sessions stored before this change SHALL read as in person, with their existing venue text.

#### Scenario: Old session
- **WHEN** a training saved before this change is opened
- **THEN** each session shows as In person with its venue unchanged

#### Scenario: Mixed training
- **WHEN** session 1 is In person at "Training Room 1" and session 2 is Online
- **THEN** the training shows each session with its own delivery

### Requirement: Setting delivery in the Trainings wizard
Each session row in the wizard SHALL offer In person or Online. It SHALL show:
- Venue for an in-person session;
- Meeting link for an online session.

Publishing or saving SHALL be refused while an online session has no valid link, with the error on that row.

#### Scenario: Missing link
- **WHEN** the admin sets session 2 to Online and leaves the link empty
- **THEN** saving shows "Enter the meeting link" on session 2

### Requirement: Your trainings on the dashboard
The learner dashboard SHALL NOT show the "Your courses" grid; My Courses keeps that list. It SHALL show a **Your trainings** section listing the acting person's instructor-led trainings that still have sessions to come, the soonest next session first.

Each training SHALL show:
- its title;
- the next session's date, time and when it is ("Today", "Tomorrow", "In N days");
- its delivery: In person with the venue, or Online with Join;
- sessions attended out of the total.

When there are none, the section SHALL say "No trainings coming up".

#### Scenario: Assigned training coming soon
- **WHEN** a learner is enrolled in a training whose next session is in 2 days, online
- **THEN** Your trainings lists it first with "In 2 days", the time, "Online", and a Join button

#### Scenario: Finished training
- **WHEN** all sessions of a training are in the past
- **THEN** it is not listed under Your trainings

### Requirement: Joining an online session
Join SHALL open the session's meeting link in a new tab, and only from 15 minutes before the start until the end of the session (start plus session length). Outside that window:
- before the session, the button SHALL be disabled with "Opens 15 min before";
- after the session ends, the button SHALL NOT show.

The same Join SHALL appear on the Schedule and in the course player's session list.

#### Scenario: Too early
- **WHEN** an online session starts at 14:30 and it is 13:00 the same day
- **THEN** Join is disabled and reads "Opens 15 min before"

#### Scenario: Join window
- **WHEN** it is 14:20 for a session starting at 14:30
- **THEN** Join is enabled and opens the meeting link in a new tab

### Requirement: Delivery shown wherever sessions show
Everywhere sessions are listed, each session SHALL show its delivery: the venue, or "Online" with the link or Join as above. This covers:
- the Schedule calendar day list and upcoming cells;
- the course player's sessions;
- the training view;
- the invitation email's session list.

#### Scenario: Invitation email
- **WHEN** an invitation is sent for a training with an online session
- **THEN** that session's line in the email reads "Online: <link>" instead of a venue
