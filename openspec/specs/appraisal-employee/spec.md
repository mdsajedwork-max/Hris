# appraisal-employee Specification

## Purpose
TBD - created by archiving change appraisal-shell-and-my-appraisal. Update Purpose after archive.

## Requirements

### Requirement: Action card

My Appraisal SHALL show one card stating the employee's current required action and its due date (e.g. "Your action: Rate yourself · Due 15 Dec"), or that no action is needed, based on the cycle stage and the employee's progress.

#### Scenario: Self-rating pending
- **WHEN** the cycle is in Self-Rating and the employee has not submitted
- **THEN** the card reads "Rate yourself" with the stage end date and links to the self-rating form

#### Scenario: Nothing to do
- **WHEN** the employee has submitted and the cycle is still in Self-Rating
- **THEN** the card states the self-rating is submitted and no action is needed

### Requirement: Topic review

During Topic Review the employee SHALL see their topics (title, description, weight) and mark each as Okay or Request Change. A change request SHALL require a reason and MAY include suggested wording. The employee SHALL be able to Confirm All or Submit Requests. Outside Topic Review, topics SHALL be read-only.

#### Scenario: Request without reason
- **WHEN** the employee chooses Request Change and submits without a reason
- **THEN** submission is blocked and the reason field is flagged

#### Scenario: Locked after stage
- **WHEN** the cycle is past Topic Review
- **THEN** topics are shown read-only with no Okay / Request Change controls

### Requirement: Self-rating

During Self-Rating the employee SHALL rate every topic from 1 (Poor) to 5 (Excellent) with an optional comment; a comment SHALL be mandatory for ratings of 1 or 5. The page SHALL show progress ("6 of 8 rated") and keep a draft of unsaved work while the user stays in the app. Submit SHALL require all topics rated, ask for confirmation, and lock the ratings.

#### Scenario: Extreme rating without comment
- **WHEN** the employee rates a topic 5 with no comment and tries to submit
- **THEN** submission is blocked and that topic's comment is flagged as required

#### Scenario: Draft kept
- **WHEN** the employee rates 3 topics, navigates to another page and returns
- **THEN** the 3 ratings are still present and progress reads "3 of N rated"

#### Scenario: Locked after submit
- **WHEN** the employee confirms submission
- **THEN** the ratings become read-only

### Requirement: Result card

From Result Published onward, the employee SHALL see the final score out of 5, the grade from the grade scale, the weighted Self / Supervisor / Corp contributions, per-topic scores and supervisor comments. Final score SHALL be (Self avg × Self%) + (Supervisor avg × Supervisor%) + (Corp × Corp%), with topic weights applied to the averages. Before Result Published, no score SHALL be shown.

#### Scenario: Grade mapping
- **WHEN** the final score is 4.2 with the default scale (4.00-4.49 = A)
- **THEN** the card shows "4.2 / 5" and grade "A"

#### Scenario: Not yet published
- **WHEN** the cycle is in Calculation
- **THEN** My Appraisal shows no score and states results are pending

### Requirement: Accept or dispute

On the result card the employee SHALL be able to Accept or Raise Concern. Raising a concern SHALL be possible only during the Dispute Window, SHALL require selecting at least one topic and a reason, and SHALL be allowed once per cycle. After submitting, the dispute status SHALL be shown.

#### Scenario: One round
- **WHEN** the employee has already submitted a dispute
- **THEN** Raise Concern is no longer available and the dispute shows as "Under review"

#### Scenario: Accept
- **WHEN** the employee clicks Accept
- **THEN** the result is marked accepted and Raise Concern is no longer offered

### Requirement: Appraisal history

My Appraisal SHALL list past closed cycles with period, final score and grade.

#### Scenario: History list
- **WHEN** the employee opens the history section
- **THEN** each previous closed cycle is listed with its score and grade
