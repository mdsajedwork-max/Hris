# ld-enrolled-progress Specification

## Purpose
Shows who is enrolled in a training, how far each person has got, how they are performing and basic analytics, on the training's edit page, with a mini profile per person.

## Requirements

### Requirement: Enrolled view
The edit page of an existing training (`?edit=<id>`) SHALL offer two views, Edit and Enrolled. Edit SHALL stay the default and behave as today. Enrolled SHALL open at `?view=enrolled`, replace the step form and its Back, Continue and save buttons, and keep the page hero and summary panel. Switching views SHALL NOT discard what has been entered in the form. The page for a new training (no `edit`) and the add-people page (`?add=`) SHALL NOT show the Enrolled view.

#### Scenario: Open the Enrolled view
- **WHEN** the user opens `?edit=<id>` of an existing training and chooses Enrolled
- **THEN** the address carries `view=enrolled` and the enrolled figures, analytics and roster are shown instead of the steps

#### Scenario: Unsaved edits survive
- **WHEN** the user changes the title, switches to Enrolled and back to Edit
- **THEN** the changed title is still in the form

### Requirement: Enrolled figures
For a published or archived training the view SHALL show: people enrolled, completed (count and share), average progress, average best score on the final assessment (when the training has one) and overdue (not completed and past the person's finish date, which is their own extended date when they have one).

#### Scenario: Figures for a running course
- **WHEN** 10 people are enrolled and 4 have completed
- **THEN** enrolled reads 10 and completed reads 4 (40%)

### Requirement: Basic analytics
The view SHALL show a status ring (completed, in progress, not started) with counts, and average progress per department. For a training with a final assessment it SHALL also show pass rate and a score distribution in 10% bands, marking bands at or above the pass mark. For a live training it SHALL show the attendance rate per session. Colour SHALL never be the only cue: counts and labels are always shown. With no final attempts or no attendance yet, the matching block SHALL say so instead of an empty chart.

#### Scenario: No final attempts yet
- **WHEN** nobody has attempted the final assessment
- **THEN** the score block reads "No final attempts yet" and no chart is drawn

### Requirement: Enrolled roster
The view SHALL list every enrolled person with name, ID, department, status, a progress bar with the percentage, sessions attended (live) or final attempts (e-learning), start date, completion date, best score (passing and failing scores distinguished) and an Overdue flag. The same roster table SHALL be used on the Overview's course page.

#### Scenario: Roster row
- **WHEN** a person has completed an e-learning course with two final attempts and a best score of 85%
- **THEN** their row shows Completed, 100%, 2 attempts, both dates and 85%

### Requirement: Mini profile
Choosing a person in the roster SHALL open a mini profile showing:
- who they are: initials avatar, name, ID, department, designation, employment type and category;
- this training: status, progress, started and completed dates, finish date and whether overdue, each final attempt with its score and pass or fail, feedback rating when given, and for a live training the mark (Present, Late, Absent, not marked) per session;
- across all of L&D: trainings enrolled, completed, average progress, average best score and overdue, and a list of their other trainings with status and progress.

The profile SHALL close with the Escape key or its close button and SHALL NOT change any data.

#### Scenario: Open and close
- **WHEN** the user clicks a person's row, then presses Escape
- **THEN** the mini profile opens for that person, then closes with the roster unchanged

#### Scenario: Person with one training
- **WHEN** the person is enrolled only in this training
- **THEN** the other-trainings list reads "No other trainings"

### Requirement: Draft and pending trainings
For a draft or pending training the view SHALL list the people currently picked in the People step as "invited at launch", with name, ID, department and designation, following unsaved picks. It SHALL show no progress, figures or charts, saying they appear once the training is published. The mini profile SHALL show who the person is and their other trainings, and say this training has not started. With nobody picked, the view SHALL say so and link to the People step.

#### Scenario: Batch 2 draft
- **WHEN** the user opens the Enrolled view of a draft with 12 people picked
- **THEN** 12 people are listed as invited at launch and the figures and charts are replaced by a note that progress starts after publishing

#### Scenario: Nobody picked
- **WHEN** the user opens the Enrolled view of a draft with no one picked
- **THEN** the view says nobody is enrolled yet and links to the People step of the form
