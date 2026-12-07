## MODIFIED Requirements

### Requirement: Attendance drives progress
For a live training with any attendance marked, each participant's progress SHALL come from attendance:
- **attended** is the number of sessions marked Present or Late;
- **progress** is attended out of the session count;
- **status** is Not started with nothing attended, In progress with some, and Completed when every session is attended, dated at the last session. For a training marked Assessed, Completed SHALL also need the participant's assessment marked Pass; until then a participant who attended every session SHALL stay In progress.

"Simulate a week" SHALL NOT change those participants' progress. Changes SHALL show on the Overview (man-hours and completion), and completions on certified trainings SHALL create certificates.

#### Scenario: Completing by attendance
- **WHEN** a participant of a certified 2-session training is marked Present at both sessions
- **THEN** their progress is 100%, their status is Completed, and a certificate appears (issued or pending, per the training's issue mode)

#### Scenario: Correction
- **WHEN** a Present cell is changed to Absent
- **THEN** the participant's attended count and progress drop accordingly; an existing certificate is not removed

#### Scenario: Assessed
- **WHEN** a participant of an assessed 2-session training attends both sessions and has no Pass yet
- **THEN** they are In progress at 100%, and become Completed when HR marks them Pass
