## MODIFIED Requirements

### Requirement: Requests tab
The Training Needs page SHALL offer a Requests tab after the Course & training lister. Its badge SHALL show the number of open topics. The tab SHALL list open training requests (pending or acknowledged) grouped by topic, ignoring case and extra spaces, with the most wanted topics first. The list SHALL stay one line per topic and SHALL show topics a page at a time.

#### Scenario: Topics grouped
- **WHEN** employees have asked for "Advanced Excel", "advanced excel" and "ADVANCED  EXCEL"
- **THEN** they appear as one topic, named with the spelling most people used

#### Scenario: Topic row
- **WHEN** the tab is open
- **THEN** each topic is one line with its name, the number of distinct people who asked, a thin bar of the departments they come from, the earliest wanted-by date and an Open action, ordered by most people and then by earliest date

#### Scenario: Summary
- **WHEN** the tab is open
- **THEN** a line above the list shows the number of topics, distinct people and open requests, for the topics currently listed

#### Scenario: Show more topics
- **WHEN** there are more than 25 topics
- **THEN** the first 25 are shown with "Show 25 more" and how many are shown of the total; each click adds 25 more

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
Opening a topic SHALL show it as its own view inside the Requests tab, with an overview of who asked and the list of each person who asked for it, once.

#### Scenario: Open a topic
- **WHEN** HR clicks Open on a topic
- **THEN** the tab shows the topic's name once, with a back button beside it and, under the name, the topic's people count, request count and earliest wanted-by date, its overview and its people, and the address includes the topic so the view can be linked to

#### Scenario: Person row
- **WHEN** a topic's people are listed
- **THEN** each person is shown with an avatar of their initials, name, employee ID, department, designation, wanted-by date and the reason they gave

#### Scenario: Asked twice
- **WHEN** the same person asked for the same topic more than once
- **THEN** they are counted and listed once, with their earliest wanted-by date

#### Scenario: Back to the list
- **WHEN** HR clicks the back button or uses the browser's Back
- **THEN** the topic list returns with the same search, filters and number of topics shown

#### Scenario: Topic gone
- **WHEN** the address names a topic that has no open requests
- **THEN** the tab shows the topic list with a short note that the topic has no open requests

### Requirement: Find a topic
HR SHALL be able to narrow the topic list by search, by department and by how many people asked.

#### Scenario: Search
- **WHEN** HR types in the search
- **THEN** only topics whose name matches, or that were asked for by a person whose name or ID matches, are listed, and the list updates shortly after typing stops

#### Scenario: Department filter
- **WHEN** HR picks a department
- **THEN** only people from that department are counted, and topics nobody in it asked for are hidden

#### Scenario: Asked by filter
- **WHEN** HR picks "Asked by 5 or more" or "Asked by 20 or more" in the people dropdown
- **THEN** only topics with at least that many people, after the other filters, are listed; "Any number of people" lists all

#### Scenario: No match
- **WHEN** nothing matches
- **THEN** the tab says no topics match and offers to clear the search and filters

### Requirement: Plan a training from a topic
Admins SHALL be able to start a new training from a topic, with its title, objective and the people who asked already filled in. Saving it SHALL mark the topic's requests as planned.

#### Scenario: Plan
- **WHEN** an admin clicks "Plan a training" in a topic's view
- **THEN** the create flow opens from that need, with the topic as the title, a requester's reason as the objective, and every person who asked for the topic pre-picked in the People step as one "Requested: <topic>" pick, whatever filters are set in the view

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
- **WHEN** a trainer opens the Requests tab or a topic
- **THEN** they see topics and people but no "Plan a training" action

## ADDED Requirements

### Requirement: Topic overview
A topic's view SHALL start with breakdowns of the people who asked: by department, by level and by wanted-by month. Each breakdown SHALL act as a filter on the people list.

#### Scenario: Breakdowns
- **WHEN** a topic is opened
- **THEN** it shows a bar for each department, each level (and "No level") and each wanted-by month, with the number of people in it, largest first for department and level and in date order for months; up to 6 bars each, with "+N more" opening the rest

#### Scenario: Click a bar
- **WHEN** HR clicks a bar
- **THEN** the people list shows only people in it, the bar is marked as selected, and the filter appears in the filter strip; clicking it again clears that filter

#### Scenario: Breakdowns follow other filters
- **WHEN** a filter from another breakdown or from the people filters is set
- **THEN** each breakdown counts only the people still shown by the other filters

### Requirement: Find a person in a topic
HR SHALL be able to find people in a topic of any size by search, filters, sorting and pages.

#### Scenario: Search
- **WHEN** HR types a name or employee ID in the topic's search
- **THEN** only matching people are listed, shortly after typing stops

#### Scenario: Filters
- **WHEN** HR picks a department, level or cluster
- **THEN** only people in it are listed, each active filter shows in a strip with a way to remove it, and "Clear all" removes them all

#### Scenario: Sort
- **WHEN** HR picks a sort
- **THEN** people are ordered by wanted-by date (earliest first, the default), by name, or by department then name

#### Scenario: Pages
- **WHEN** more than 25 people match
- **THEN** 25 are shown per page with page numbers, previous and next, and "Showing 26–50 of N"; changing the search, a filter or the sort goes back to page 1

#### Scenario: No match
- **WHEN** no person matches
- **THEN** the view says nobody matches and offers to clear the search and filters

### Requirement: Large request volumes
The Requests tab SHALL stay correct and usable with 5,000 employees and 15,000 open requests.

#### Scenario: Correct counts at size
- **WHEN** there are 5,000 employees and 15,000 open requests across many topics
- **THEN** every topic counts each person once, the summary totals match the requests, and no topic loses or duplicates a person

#### Scenario: Bounded drawing
- **WHEN** a topic has 1,000 people or there are 500 topics
- **THEN** at most one page of topics or people is drawn at a time
