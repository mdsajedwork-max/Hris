# appraisal-supervisor Specification

## Purpose
TBD - created by archiving change appraisal-team. Update Purpose after archive.

## Requirements

### Requirement: Team list

Team Appraisals SHALL list every direct report of the current user with name, designation, a status chip and the available action. Status SHALL be one of: Topics pending, Pending self-rating, Ready to rate, Rated, Concern raised, Result published.

#### Scenario: Mixed progress
- **WHEN** the cycle is in Supervisor Rating and one report has submitted a self-rating and another has not
- **THEN** the first shows "Ready to rate" with a Rate action and the second shows "Self-rating not submitted" with a Rate action

#### Scenario: Not a supervisor
- **WHEN** the current user has no direct reports
- **THEN** Team Appraisals states there is no team to appraise

### Requirement: Side-by-side supervisor rating

During Supervisor Rating the supervisor SHALL rate each topic of a report using the percentage presets (20/40/60/80/100) or a custom whole number 0-100, shown next to the employee's self-rating and comment. A comment SHALL be mandatory for ratings of 40% or below or 90% or above. The screen SHALL include an overall remark. Submit SHALL require all topics rated and all mandatory comments, ask for confirmation, and lock the ratings. Rating SHALL NOT be possible before Supervisor Rating or after it ends.

#### Scenario: Extreme rating without comment
- **WHEN** the supervisor rates a topic 100% with no comment
- **THEN** submission is blocked and the comment is flagged as required

#### Scenario: Locked after submit
- **WHEN** the supervisor confirms submission
- **THEN** the ratings become read-only and the report shows "Rated"

#### Scenario: Missing self-rating
- **WHEN** the report did not submit a self-rating
- **THEN** the self column shows "Not submitted" and the supervisor can still rate

### Requirement: Gap highlight

When the supervisor's rating differs from the employee's self-rating by 20 percentage points or more, the topic SHALL be highlighted with the gap size and a prompt to explain it in the comment. The highlight SHALL NOT block submission on its own.

#### Scenario: Large gap
- **WHEN** the employee rated 80% and the supervisor enters 50%
- **THEN** the topic shows "Gap 30 pts" and a prompt to explain

### Requirement: Concern resolution

During the Dispute Window, a report with an open concern SHALL show the disputed topics next to the original ratings and the employee's reason. For each disputed topic the supervisor SHALL either update their rating with a mandatory reason, or keep it with a mandatory explanation. Only the supervisor's ratings SHALL change. On submit the concern is resolved, the final score recalculates, and the employee's result card SHALL show the previous and new score.

#### Scenario: Update rating
- **WHEN** the supervisor changes a disputed topic from 60% to 80% with a reason and submits
- **THEN** the concern is resolved and the employee sees "Previous 3.97 → New 4.05" (values per formula)

#### Scenario: Keep rating without explanation
- **WHEN** the supervisor chooses Keep for a topic and leaves the explanation empty
- **THEN** submission is blocked

### Requirement: Team results

From Result Published, Team Appraisals SHALL show each report's final score in points and grade (read-only).

#### Scenario: Published
- **WHEN** the cycle is in Result Published
- **THEN** each rated report shows its score out of 5 and grade
