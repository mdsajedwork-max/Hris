## Purpose

Shows HR and L&D what training employees have asked for on the Training Needs page, grouped by topic with the people behind each one, and lets admins plan a training for a topic straight from there.

## ADDED Requirements

### Requirement: Requests tab
The Training Needs page SHALL offer a Requests tab after the Course & training lister. Its badge SHALL show the number of open topics. The tab SHALL list open training requests (pending or acknowledged) grouped by topic, ignoring case and extra spaces, with the most wanted topics first.

#### Scenario: Topics grouped
- **WHEN** employees have asked for "Advanced Excel", "advanced excel" and "ADVANCED  EXCEL"
- **THEN** they appear as one topic, named with the spelling most people used

#### Scenario: Topic row
- **WHEN** the tab is open
- **THEN** each topic shows its name, the number of distinct people who asked, their departments and the earliest wanted-by date, ordered by most people and then by earliest date

#### Scenario: Planned requests left out
- **WHEN** a request has been planned into a training
- **THEN** it is not counted, and a topic with only planned requests is not listed

#### Scenario: Nothing asked
- **WHEN** there are no open requests
- **THEN** the tab says no training has been asked for yet

#### Scenario: Open from a link
- **WHEN** the page is opened with `?tab=requests`
- **THEN** the Requests tab is shown

### Requirement: People behind a topic
Expanding a topic SHALL show each person who asked for it, once.

#### Scenario: Expand
- **WHEN** HR expands a topic
- **THEN** each person is shown with an avatar of their initials, name, employee ID, department, designation, wanted-by date and the reason they gave

#### Scenario: Asked twice
- **WHEN** the same person asked for the same topic more than once
- **THEN** they are counted and listed once, with their earliest wanted-by date

#### Scenario: Collapse
- **WHEN** HR collapses an expanded topic
- **THEN** the people list hides and the topic row stays

### Requirement: Find a topic
HR SHALL be able to narrow the list by search and by department.

#### Scenario: Search
- **WHEN** HR types in the search
- **THEN** only topics whose name matches, or that were asked for by a person whose name or ID matches, are listed; a topic matched by a person opens showing that person

#### Scenario: Department filter
- **WHEN** HR picks a department
- **THEN** only people from that department are counted and listed, and topics nobody in it asked for are hidden

#### Scenario: No match
- **WHEN** nothing matches
- **THEN** the tab says no topics match and offers to clear the search and filter

### Requirement: Plan a training from a topic
Admins SHALL be able to start a new training from a topic, with its title, objective and the people who asked already filled in. Saving it SHALL mark the topic's requests as planned.

#### Scenario: Plan
- **WHEN** an admin clicks "Plan a training" on a topic
- **THEN** the create flow opens from that need, with the topic as the title, a requester's reason as the objective, and the people who asked pre-picked in the People step as one "Requested: <topic>" pick

#### Scenario: Change the people
- **WHEN** the admin removes that pick, unticks someone, or adds others in the People step
- **THEN** the training uses the people as edited

#### Scenario: Saved
- **WHEN** the admin saves the new training
- **THEN** every open request in that topic is marked planned into it, the topic leaves the Requests tab, and each employee sees it as planned into that training

#### Scenario: Leave without saving
- **WHEN** the admin leaves the create flow without saving
- **THEN** the requests stay open and the topic stays in the tab

#### Scenario: Trainers
- **WHEN** a trainer opens the Requests tab
- **THEN** they see topics and people but no "Plan a training" action
