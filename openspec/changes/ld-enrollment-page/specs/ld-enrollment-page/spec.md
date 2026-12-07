## Purpose

Gives L&D admins one Manage page for getting people into courses and trainings: requests to decide, invitations sent, who is in what, and inviting anyone to a course.

## ADDED Requirements

### Requirement: Enrollment page
The Manage menu SHALL list **Enrollment** instead of Invitations, Responses and Participants. The page SHALL have the tabs Requests (default), Invitations and Participants, each with its count, and no side panel.

#### Scenario: Open Enrollment
- **WHEN** an admin opens Enrollment
- **THEN** the Requests tab shows the requests waiting for a decision

### Requirement: Requests, invitations, participants
The Requests tab SHALL list requests to join, for more time, for another attempt and RSVPs, filterable Waiting or Decided, by kind and by search, each with Approve and Reject (with a reason) while waiting. The Invitations tab SHALL list the invitation batches sent with started and not-started counts and Remind. The Participants tab SHALL show who is enrolled in each training as today.

#### Scenario: Approve a join request
- **WHEN** an admin approves Rahim's request to join Excel Essentials
- **THEN** Rahim is enrolled and the request moves to Decided

### Requirement: Invite people
An **Invite people** action SHALL open a pop-up to pick a published course or training and one or more people, by name or department, whether or not they are in its audience, and send. Sending SHALL enroll those not already in it and record an invitation batch that shows in the Invitations tab.

#### Scenario: Custom invitation
- **WHEN** an admin invites Nadia, who is outside Cyber Awareness's audience
- **THEN** Nadia is enrolled in Cyber Awareness and a new batch with her lists in Invitations

#### Scenario: Already enrolled
- **WHEN** the picked people are all already in the course
- **THEN** Send is disabled with "Everyone picked is already in it"

### Requirement: Old addresses
`/learning-development/invitations`, `/responses` and `/participants` SHALL redirect to Enrollment on the Invitations, Requests and Participants tab, keeping their query.

#### Scenario: Old responses link
- **WHEN** someone opens `/learning-development/responses`
- **THEN** Enrollment opens on the Requests tab
