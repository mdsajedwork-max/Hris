## Purpose

Lets learners see the requests they sent to L&D (to join a course, for more time, for another attempt) and the answers, from Courses & Trainings instead of a separate menu item.

## ADDED Requirements

### Requirement: Requests pop-up
The Learn menu SHALL NOT list My Requests. The Courses & Trainings header SHALL show a **Requests** link with the number waiting for L&D (or the total when none is waiting); it SHALL open a pop-up (`?show=requests`) listing the learner's requests newest first, each with what was asked, the course, the reason, when, its status and L&D's note, and a pointer to My MDP for trainings not offered.

#### Scenario: Open requests
- **WHEN** a learner with one request waiting clicks Requests
- **THEN** a pop-up lists their requests, the waiting one marked as waiting for L&D

### Requirement: Old My Requests address
Opening `/learning-development/learn/requests` SHALL redirect to Courses & Trainings with the requests pop-up open.

#### Scenario: Old link
- **WHEN** a learner opens the old My Requests address
- **THEN** Courses & Trainings opens with the requests pop-up showing
