## Purpose
Defines the information hierarchy of the offboarding stage banner so users immediately see which step they are on and what action to take next.

## ADDED Requirements

### Requirement: Three-level hierarchy
The banner SHALL present, in order: a small eyebrow identifying the step, an action-first headline stating what the user must do now, and one muted meta line with owner, SLA or key facts. Actions SHALL be placed on the right of the headline block.

#### Scenario: Any in-progress stage
- **WHEN** the active stage is 3 through 7
- **THEN** the banner shows "STEP n OF 7" as plain text, a one-line imperative headline, and one meta line

#### Scenario: Final stage
- **WHEN** the case is fully disbursed
- **THEN** the eyebrow reads "COMPLETE", the headline states the next available actions (print voucher or archive), and the meta line shows the disbursement date and owner

### Requirement: No capsule styling or filler
The banner SHALL NOT use capsule/pill-styled labels, SHALL NOT include a divider between header and body, and SHALL NOT include a secondary explanatory sentence.

#### Scenario: Banner content
- **WHEN** any stage banner is displayed
- **THEN** no element is styled as a rounded pill and only the eyebrow, headline and meta line are shown as text

### Requirement: Single primary action
Each stage SHALL show at most one filled primary button; other actions SHALL be visually secondary (outlined).

#### Scenario: Stage with two actions
- **WHEN** a stage offers a review action and an advance action
- **THEN** the advance action is the filled primary button and the review action is outlined

### Requirement: Action-first headline copy
The headline SHALL describe the user's next action rather than the case status; status facts (pending counts, amounts, bank details) appear in the meta line.

#### Scenario: Pending clearances
- **WHEN** stage 3 has uncleared departments
- **THEN** the headline reads "Verify {n} pending clearances" and the meta line shows owner and SLA
