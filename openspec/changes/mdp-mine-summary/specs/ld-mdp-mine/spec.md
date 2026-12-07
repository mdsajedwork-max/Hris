## Purpose

Shows a person their current Management Development Plan at a glance on the Mine tab, with its deadline, per-category progress and what changed, so the page is useful before they open the editor.

## ADDED Requirements

### Requirement: Current MDP summary
When a TNA cycle is published and the person can start or has an MDP in it, the Mine tab SHALL show a header strip with the cycle period, the MDP status (Not started when none), the days left while the cycle is open, and one action: Start MDP when none exists, Continue while it is Draft or Returned or while the cycle is open, and Print once Approved. Below it SHALL be one row per category the person is asked to fill (Functional only when the person has a cluster), each showing the chosen count against the allowed range, the chosen trainings by title, and "pick N more" when below the minimum. Selecting a row SHALL open the MDP editor.

#### Scenario: Draft with picks missing
- **WHEN** a person has a draft MDP with one IT Skills training and the cycle needs two
- **THEN** the IT Skills row shows "1 of 2", the chosen title and "pick 1 more", and the strip shows Continue

#### Scenario: Not started
- **WHEN** the cycle is open and the person has no MDP
- **THEN** the strip shows Not started and Start MDP, and each category row shows its allowed range with no trainings

#### Scenario: Approved
- **WHEN** the MDP is approved
- **THEN** the rows are read-only, the strip shows Approved and Print

### Requirement: Decision notices and earlier MDPs
The Mine tab SHALL show a "Since you last opened it" line only when the current MDP has decision notices (returned, trainings approved or rejected), and an "Earlier" list of the person's MDPs from other cycles, with status and Print when approved, only when there are any. It SHALL NOT show either section when empty.

#### Scenario: Nothing new
- **WHEN** the current MDP has no unseen decisions and no earlier MDPs exist
- **THEN** neither the notice line nor the Earlier list is shown

#### Scenario: Returned
- **WHEN** the supervisor returned the MDP with a comment
- **THEN** the notice line shows that it was returned and the comment

### Requirement: Cannot start
When the person cannot start an MDP (no cycle, not yet open, closed, not part of the cycle, designation without a level), the Mine tab SHALL show only the single message that explains why, and the person's earlier MDPs if any.

#### Scenario: No cycle
- **WHEN** no TNA cycle is published
- **THEN** the Mine tab shows one line saying no cycle is open and nothing else
