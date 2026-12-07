## Purpose

The journey guide shows how a course is made, who it can be offered to, and what taking it feels like. A blank course is offered to one person outside the MDP/TNA cycle, the trainer builds its content, and the employee takes it lesson by lesson.

## ADDED Requirements

### Requirement: Act order
The journey SHALL run these acts in order, each from the perspective shown:

| # | Act | Perspective |
|---|-----|-------------|
| 1 | Welcome | Admin |
| 2 | Overview | Admin |
| 3 | TNA set-up | Admin |
| 4 | MDP choose | Employee |
| 5 | MDP decide | Supervisor |
| 6 | HR approves and plans | Admin |
| 7 | People | Admin |
| 8 | Course from blank | Admin |
| 9 | Build the content | Trainer |
| 10 | Review and launch | Admin |
| 11 | Enrollment | Admin |
| 12 | The employee learns | Employee |
| 13 | The trainer grades | Trainer |
| 14 | The final test | Employee |
| 15 | Release the certificate | Admin |
| 16 | Collect the certificate | Employee |
| 17 | Close the loop | Admin |

The act picker SHALL list all 17 acts.

#### Scenario: Act list
- **WHEN** the user opens the act picker
- **THEN** it lists 17 acts in the order above

### Requirement: Learner profile
Act 7 SHALL open the People page and then the demo employee's learner profile, highlighting what it shows: their enrollments, progress and MDP.

#### Scenario: Profile opens
- **WHEN** act 7's second step shows
- **THEN** the demo employee's profile is on screen and highlighted

### Requirement: A course for one person, outside MDP and TNA
Act 8 SHALL create a new e-learning course from blank in the course editor, not a copy of a sample. It SHALL show these steps:
- **Course:** details, with certificates issued after review.
- **Trainer:** the demo trainer.
- **People:** exactly one employee picked, the demo employee. The text SHALL say this offers the course to one person outside the MDP/TNA cycle.

The course SHALL be saved as a draft with no content yet.

#### Scenario: One learner
- **WHEN** act 8 ends
- **THEN** a draft e-learning course exists whose audience is the single demo employee, with the demo trainer and review certificates

### Requirement: The trainer builds the content
Act 9, as the trainer, SHALL open the course editor's Content step and show these being added:
- a module;
- a video lesson;
- a text lesson;
- a quiz lesson;
- an assignment lesson with a document attached.

It SHALL then show the Final test step's question bank. The guide fills these in. Adding one question to the quiz lesson SHALL be a task the user does, with Show me. The act SHALL end with the trainer submitting the course for review, which the trainer cannot publish.

#### Scenario: Your turn on the quiz
- **WHEN** the quiz step shows and the user adds a question to the quiz lesson and saves it
- **THEN** the guide sees the quiz has a question and enables Next

#### Scenario: Submitted
- **WHEN** act 9 ends
- **THEN** the course is Pending review with one module holding the five lessons, the document attached, and a final-test bank

### Requirement: Review and launch
Act 10, as the admin, SHALL open the pending course and publish and launch it. Launching SHALL enroll the demo employee and send their invitation.

#### Scenario: Launched
- **WHEN** act 10 ends
- **THEN** the course is published, the demo employee is its only participant, and an invitation for it exists

### Requirement: The employee takes each lesson
Act 12, as the employee, SHALL do these screen by screen in the course player:
1. Open the course from My Learning.
2. Watch the video lesson. It is marked done by the guide while showing the player.
3. Read the text lesson.
4. Take the quiz lesson. This is a task with Show me: answering and submitting it is the user's turn.
5. Open the lesson's documents drawer, highlighting the attached document.
6. Hand in the assignment. This is a task with Show me.
7. Open Courses and Trainings, then Explore and Materials, and highlight a library document.

#### Scenario: Quiz by hand
- **WHEN** the quiz step shows and the user answers and submits it
- **THEN** the guide sees the quiz taken and enables Next

#### Scenario: Documents drawer
- **WHEN** the documents step shows
- **THEN** the drawer is open and the attached document is highlighted

### Requirement: The real final test
Act 14 SHALL open the final test screen. The user MAY answer and submit it. Show me SHALL answer every question correctly and submit. After submitting, the course SHALL be complete and its certificate SHALL wait in the review queue.

#### Scenario: Show me on the test
- **WHEN** the user presses Show me on the final test step
- **THEN** the test is passed, the course is completed and a pending certificate exists

### Requirement: Leaderboard with a podium
Because the journey course has a single learner, the leaderboard step SHALL show the leaderboard of the course with the most ranked learners, picked on screen. The text SHALL say why.

#### Scenario: Podium shown
- **WHEN** the leaderboard step shows
- **THEN** the selected course has at least three ranked learners

### Requirement: Jumping still prepares the data
Jumping forward to any act SHALL do the skipped acts' actions and tasks, including the new ones, so the act starts with the data it needs.

#### Scenario: Jump to the learner
- **WHEN** the user jumps from act 2 to act 12
- **THEN** the course exists, has its content, is published with the demo employee enrolled, and act 12 opens on it

### Requirement: Two languages
Every new text SHALL be in English and Bangla.

#### Scenario: Bangla
- **WHEN** the language is Bangla on any new step
- **THEN** its title and text are in Bangla script
