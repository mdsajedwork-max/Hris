## MODIFIED Requirements

### Requirement: Self-rating

During Self-Rating the employee SHALL rate every topic as a whole percentage from 0 to 100, either by choosing a preset — 20% (Poor), 40% (Fair), 60% (Good), 80% (Very Good), 100% (Excellent) — or by choosing Custom and entering a whole number from 0 to 100. A comment SHALL be mandatory when the rating is 40% or below or 90% or above, whether preset or custom; otherwise it is optional. The page SHALL show progress ("6 of 8 rated") and keep a draft of unsaved work while the user stays in the app. Submit SHALL require all topics rated with valid values and all mandatory comments, ask for confirmation, and lock the ratings.

#### Scenario: High preset without comment
- **WHEN** the employee picks 100% for a topic with no comment
- **THEN** submission is blocked and that topic's comment is flagged as required

#### Scenario: Low custom value without comment
- **WHEN** the employee enters a custom 35% with no comment
- **THEN** submission is blocked and that topic's comment is flagged as required

#### Scenario: Boundary values
- **WHEN** the employee enters 90% or 40%
- **THEN** a comment is required; for 41% or 89% the comment is optional

#### Scenario: Invalid custom value
- **WHEN** the employee enters a value outside 0-100 or a non-whole number in Custom
- **THEN** the value is rejected with an inline error and the topic counts as not rated

#### Scenario: Preset replaces custom
- **WHEN** the employee has a custom value and then picks a preset
- **THEN** the rating becomes the preset value and the custom input is cleared

#### Scenario: Draft kept
- **WHEN** the employee rates 3 topics, navigates to another page and returns
- **THEN** the 3 ratings (preset or custom) are still present and progress reads "3 of N rated"

#### Scenario: Locked after submit
- **WHEN** the employee confirms submission
- **THEN** the ratings become read-only

### Requirement: Result card

From Result Published onward, the employee SHALL see the final score in points out of 5, the grade from the grade scale, the Self / Supervisor / Corp averages as percentages with their weights, per-topic ratings as percentages and supervisor comments. Final % SHALL be (Self avg % × Self weight) + (Supervisor avg % × Supervisor weight) + (Corp % × Corp weight), with topic weights applied to the averages; final points SHALL be Final % ÷ 20, rounded to 2 decimals. Before Result Published, no score SHALL be shown.

#### Scenario: Points and grade
- **WHEN** the final percentage is 84%
- **THEN** the card shows "4.20 / 5" and grade "A" with the default scale (4.00-4.49 = A)

#### Scenario: Breakdown in percent
- **WHEN** the result is shown
- **THEN** the Self, Supervisor and Corp tiles and the per-topic table show percentages

#### Scenario: Not yet published
- **WHEN** the cycle is in Calculation
- **THEN** My Appraisal shows no score and states results are pending
