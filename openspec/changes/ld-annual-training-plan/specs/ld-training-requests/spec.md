## MODIFIED Requirements

### Requirement: Plan a training from a topic
Admins SHALL be able to plan a ticked Type from the Requests tab. Planning SHALL open the Type's plan in the annual training plan, not the course form. A tick SHALL be planned only while its person is in a training created from, or linked to, a plan slot of its Type. The people in a training SHALL be its participants once it is published or archived, and otherwise the people its audience picks. Ticks SHALL follow every save of such a training.

#### Scenario: Plan
- **WHEN** an admin clicks "Plan" in a Type's view
- **THEN** the Training Needs page switches to the Annual plan tab with that Type's plan panel open, for the earliest year from this year on that has a slot without a training for the Type, or else the default plan year

#### Scenario: Planned pill
- **WHEN** a Type has slots in this year or a later year
- **THEN** its row and its view in the Requests tab show "N planned", where N is the number of its slots in this year and later years

#### Scenario: Ticks become planned with a training
- **WHEN** a training created from, or linked to, one of the Type's slots is saved
- **THEN** the open ticks on that Type of the people in that training are marked planned into it, and the other people's ticks stay open

#### Scenario: Edited before launch
- **WHEN** the people of a slot's training that has no participants yet (a draft or a pending training) are changed and saved
- **THEN** the ticks of people taken out are reopened and the open ticks on the Type of people put in become planned

#### Scenario: Added later
- **WHEN** people are added to a published slot training, through Add people or an approved enrolment request
- **THEN** their open ticks on the Type become planned into it

#### Scenario: Removed from the People step
- **WHEN** the admin removes someone from the People step before saving a training created from a slot
- **THEN** that person's tick stays open and they stay in the Requests tab

#### Scenario: Planning alone changes no tick
- **WHEN** slots are added, edited or removed without a training being saved
- **THEN** no tick changes, and the Type stays in the Requests tab while it has open ticks

#### Scenario: Trainers
- **WHEN** a trainer opens the Requests tab or a Type
- **THEN** they see the folders, people and "N planned", but no "Plan" action
