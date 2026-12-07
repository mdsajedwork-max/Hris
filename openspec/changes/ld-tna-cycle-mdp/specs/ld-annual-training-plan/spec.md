## REMOVED Requirements

### Requirement: Plan slots
**Reason**: The annual plan is a calendar-year plan of slots per Type built on ticks. The TNA plan plans per cycle, from approved MDP lines, in course batches with capacity and cost (doc §3 S4, §6).
**Migration**: Saved slots are dropped with the requests data. Cycle batches replace them in P5.

### Requirement: Annual plan tab
**Reason**: The plan tab is removed from Training Needs; it planned from unapproved ticks.
**Migration**: `?tab=plan` opens the first Training Needs tab. P5 adds planning for a closed cycle.

### Requirement: Plan a Type
**Reason**: There are no ticks to plan from, and demand can't be scheduled before approval.
**Migration**: None in this release; P5 plans batches from approved lines.

### Requirement: Coverage
**Reason**: Coverage counted ticks against slot seats.
**Migration**: P5 counts approved lines against batch capacity, with a waitlist.

### Requirement: Create a training from a slot
**Reason**: Slots are removed.
**Migration**: Trainings are created from Manage Courses & Trainings as usual.

### Requirement: Link and unlink trainings
**Reason**: Slots are removed.
**Migration**: Existing trainings are unchanged; links to slots are dropped with the slots.

### Requirement: Plan against actual
**Reason**: The plan is removed.
**Migration**: TNA versus delivered reports come in P6.

### Requirement: Plan roles
**Reason**: The plan is removed.
**Migration**: None.

### Requirement: Plan at size
**Reason**: The plan is removed.
**Migration**: None.
