# ld-learner-requests Specification

## Purpose
Lets a learner ask L&D for more time on a course, for a new training topic, and see the status of everything they have asked for, using the same queues the admin already works from.

## Requirements

### Requirement: Course time extension
From a course in My Courses or the player, the learner SHALL be able to request a later finish date with a reason. The request SHALL appear in the admin Responses inbox. Approval SHALL set the learner's personal finish date for that course. Only one pending extension per course SHALL be allowed.

#### Scenario: Extension approved
- **WHEN** the admin approves an extension to 30 November
- **THEN** the learner's course shows the due date 30 November and is no longer overdue

### Requirement: Training requisition
The learner SHALL be able to submit a training requisition with a topic, an objective and a tentative date. It SHALL appear as Pending in My Requests and in the admin Training Needs page, and SHALL show Acknowledged or Planned once the admin acts.

#### Scenario: Requisition acknowledged
- **WHEN** the admin acknowledges the learner's requisition
- **THEN** My Requests shows it as Acknowledged with the date

### Requirement: My Requests list
My Requests SHALL list the acting person's requests in two tabs:
- **Extensions & enrollments:** enrollment, finish-date extension and extra-attempt requests.
- **Requisitions.**

Each request SHALL show its status (Pending, Approved, Rejected, Acknowledged, Planned), the decision date and any rejection reason.

#### Scenario: Rejected with reason
- **WHEN** the admin rejects an enrollment request with the reason "Not in your role plan"
- **THEN** My Requests shows Rejected with that reason
