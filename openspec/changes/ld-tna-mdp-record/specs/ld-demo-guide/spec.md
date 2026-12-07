## ADDED Requirements

### Requirement: Guide covers the MDP record
The demo guide, in English and Bangla, SHALL:
- in act 2, point out the pre-filled employee and supervisor details and the confirmation box. Its submit action SHALL tick the confirmation before submitting;
- after HR approves the MDP in act 4, show the MDP's print view with its acknowledgments;
- show the employee's My MDP list once, in act 6.

#### Scenario: Acknowledgment in the guide
- **WHEN** the guide reaches the submit step in act 2
- **THEN** it explains the confirmation, and its action records the acknowledgment and submits

#### Scenario: Print in the guide
- **WHEN** the guide has approved the MDP in act 4
- **THEN** its next step shows the print view with the employee, supervisor and HR acknowledgments
