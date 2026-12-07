# ld-responses Specification

## Purpose
One inbox for what employees send back to L&D (RSVPs to live sessions, enrollment requests and extension requests), with recorded decisions that take effect (FDD-02 FR-3.3, FR-3.4, FR-3.5, Workflow 5.2).

## Requirements

### Requirement: Responses inbox
The "Responses" sub-menu SHALL open `/learning-development/responses` in the L&D desk layout:
- hero figures: open items, RSVPs, enrollment requests, extension requests, and decided this week;
- a "Needs attention" panel listing proposals of a new time for sessions within 7 days, and requests open for more than 5 days;
- chips for All, RSVPs, Enrollment and Extensions, an Open or Decided filter, and a search by employee or training.

Each item SHALL show the employee, the training, what was asked, when, and its decision once decided.

#### Scenario: Menu opens the page
- **WHEN** the user clicks Learning & Development → Responses
- **THEN** the Responses page opens, not the placeholder

### Requirement: RSVPs
An RSVP SHALL answer a live training invitation with Accept, Decline or Propose a new time (a date, and optionally a session). Accept and Decline SHALL be recorded as answered and need no decision. A mandatory training SHALL never carry a Decline. For a proposal, L&D SHALL choose:
- **Move session:** sets the session's date to the proposed date and records it in the training history;
- **Keep the date**, with an optional note.

The RSVP answer of each participant SHALL be shown on the Participants attendance grid.

#### Scenario: Move session
- **WHEN** L&D moves session 2 to the proposed 20 Oct
- **THEN** the training's session 2 is dated 20 Oct and its history records the move

#### Scenario: No decline on mandatory
- **WHEN** RSVPs are generated for a mandatory training
- **THEN** none of them is a Decline

### Requirement: Enrollment requests
An enrollment request SHALL ask to join a published optional training. **Approve** SHALL add the employee to the training's participants through the same path as Add people, creating an invitation batch. **Reject** SHALL require a reason. A request for someone already enrolled SHALL be approved with no change and the note "Already enrolled".

#### Scenario: Approve
- **WHEN** L&D approves Mitu Das's request for an optional course
- **THEN** she is a participant, a new invitation batch exists, and the request shows "Approved"

### Requirement: Extension requests
An extension request SHALL ask for a later finish date (batch) or a later assessment deadline, with the requested date and a reason. **Approve** SHALL set that person's personal finish date for that training to the requested date. **Reject** SHALL require a reason. A personal finish date SHALL replace the training's finish date when deciding whether that person is overdue.

#### Scenario: Extension clears overdue
- **WHEN** an overdue learner's extension to a date next month is approved
- **THEN** they are no longer counted as overdue on the Overview

### Requirement: Decisions are recorded
Every decision SHALL record the outcome (Approved, Rejected, Moved, Kept or Answered), who, when, and the note. A decided item SHALL NOT be decided again.

#### Scenario: Reject needs a reason
- **WHEN** L&D rejects without a reason
- **THEN** nothing is saved

### Requirement: Simulated input
Until the learner portal exists, requisitions, RSVPs and requests SHALL come from sample data. The dev simulator's "Simulate a week" SHALL also create a few new ones deterministically. The dev simulator's reset SHALL restore the sample data.

#### Scenario: New week brings new items
- **WHEN** the user presses "Simulate a week"
- **THEN** new open items can appear in Responses and new requisitions in Training Needs
