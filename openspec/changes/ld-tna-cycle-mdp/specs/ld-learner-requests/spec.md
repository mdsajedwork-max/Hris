## MODIFIED Requirements

### Requirement: My Requests list
My Requests SHALL list the acting person's enrollment, finish-date extension and extra-attempt requests in one list. Each request SHALL show its status (Pending, Approved or Rejected), the decision date and any rejection reason. My Requests SHALL point to My MDP for a training that is not offered.

#### Scenario: Rejected with reason
- **WHEN** the admin rejects an enrollment request with the reason "Not in your role plan"
- **THEN** My Requests shows Rejected with that reason

#### Scenario: Ask for a training not offered
- **WHEN** a learner looks for a way to ask for a new training on My Requests
- **THEN** a line points them to the Additional section of My MDP, with a link

## REMOVED Requirements

### Requirement: Training requisition
**Reason**: Free-text training requisitions conflict with the TNA plan. There, training that isn't in the catalogue is asked for as an Additional line on the employee's MDP, with a title, In-house or External and a justification, within the cycle's Additional limit (doc §2.5, §4.4, V6). No HR screen shows requisitions today. This retires FDD FR-3.6, FR-9.13 and §5.5.
**Migration**: Learners use the Additional section of My MDP. Saved requisitions are dropped with the requests data.
