# ld-journey-guide Specification

## Purpose
The L&D play guide walks a client through one employee's whole learning journey, from the admin's setup to the employee collecting a certificate, switching role for them and saying whose perspective each part is from.

## Requirements

### Requirement: One journey from setup to certificate
The play guide SHALL be a single walk-through that replaces the former TNA-only guide. It SHALL follow one demo employee through these acts in order:
1. Welcome and the sidebar map (Admin)
2. Overview: KPI cards, the status donut and its figures, Needs action (Admin)
3. TNA set-up: master data, opening the cycle (Admin)
4. MDP: picking trainings and submitting (Employee)
5. MDP Team tab: reviewing, approving and sending to HR (Supervisor)
6. TNA review, closing the cycle, planning and the calendar (Admin)
7. Manage Courses: creating and publishing an e-learning course with content, a final test and certificates set to review, then inviting the employee (Admin)
8. Enrollment: Invitations and Participants (Admin)
9. My Teaching and content gaps (Trainer)
10. Learn home, My Learning, the course page, a lesson, a quiz and submitting an assignment (Employee)
11. Submissions: grading the assignment (Trainer)
12. The final test and the course completed (Employee)
13. Certificates, Pending tab: filters, preview, Release (Admin)
14. Achievements: the certificate (view and download), points and rewards (redeeming a reward), the leaderboard (Employee)
15. Approving the redemption, the Overview after the journey, and the finish (Admin)

#### Scenario: Journey ends at the certificate
- **WHEN** a user plays the guide from start to end
- **THEN** the last employee act shows the employee's released certificate on Achievements, and the guide ends after the admin act that follows

#### Scenario: Former guide removed
- **WHEN** the guide is played
- **THEN** none of the former TNA-only steps that are not part of the acts above are shown, and no live-training attendance step is shown

### Requirement: Automatic role switch with a stated perspective
The guide SHALL switch the acting role by itself whenever a step's role differs from the previous step's. Before the first step of each new role it SHALL show a card whose title states the perspective, for example "Now watching as the Employee: <name>", with one line on what that role does. Every step bubble SHALL show the current perspective (Admin, Employee, Supervisor or Trainer). The Supervisor perspective SHALL be the employee role acting as the demo employee's supervisor.

#### Scenario: Switch to trainer
- **WHEN** the guide moves from an Employee step to a Trainer step
- **THEN** the app acts as the trainer, a card reads "Now watching as the Trainer" with the trainer's name, and the following bubbles show "Trainer"

#### Scenario: Back across a switch
- **WHEN** the user presses Back from the first step after a role change
- **THEN** the guide returns to the previous role and shows that role's perspective

### Requirement: Jump between acts
The guide SHALL let the user jump to the start of any act. Jumping forward SHALL bring the demo data to the state that act needs, by doing the skipped acts' actions.

#### Scenario: Skip to certificates
- **WHEN** the user jumps from act 2 to act 13
- **THEN** the employee has completed the course, a certificate is waiting in Certificates → Pending, and act 13 shows with the Admin perspective

### Requirement: Practice tasks and Show me
Steps where the user does the work SHALL wait until the work is done in the data, and Show me SHALL do it for them. At least these SHALL be tasks: submitting the MDP, the supervisor approving it, submitting the assignment, grading it, and releasing the certificate.

#### Scenario: Release by hand
- **WHEN** the release step shows and the user presses Release on the employee's row
- **THEN** the guide sees the certificate as issued and enables Next

### Requirement: Prepared demo data and reset
Starting the guide SHALL make sure the demo data has the following, adding anything that is missing:
- one demo employee with a supervisor
- a trainer
- an e-learning course with a lesson, a quiz, an assignment and a final test
- certificate issue set to review
- a reward in stock that the employee's points cover after completion

Finishing or closing the guide SHALL reset the sample data and return the user to the role and screen they started from.

#### Scenario: Missing course
- **WHEN** the guide starts on sample data without such a course
- **THEN** the course is created before act 1, and act 10 opens it

#### Scenario: Close midway
- **WHEN** the user closes the guide during act 11
- **THEN** the sample data is reset and the user is back as the role and page they started from

### Requirement: Every step targets a visible element
Each step with a target SHALL point at an element that is on screen when the step shows, after its screen opens. A step whose target is missing SHALL show centred rather than fail.

#### Scenario: Target present
- **WHEN** any targeted step of the journey shows
- **THEN** the highlighted element is the one the step's text describes

### Requirement: Two languages
Every guide text, including role cards and the perspective label, SHALL be in English and in Bangla, switchable from the bubble.

#### Scenario: Bangla perspective card
- **WHEN** the language is Bangla and the role switches to Supervisor
- **THEN** the card's title and text are in Bangla
