## MODIFIED Requirements

### Requirement: Simulated input
Until the learner portal exists, RSVPs and requests SHALL come from sample data. The dev simulator's "Simulate a week" SHALL also create a few new ones deterministically. The dev simulator's reset SHALL restore the sample data.

#### Scenario: New week brings new items
- **WHEN** the user presses "Simulate a week"
- **THEN** new open items can appear in Responses
