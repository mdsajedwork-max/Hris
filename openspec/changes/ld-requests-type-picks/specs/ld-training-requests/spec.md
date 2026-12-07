## MODIFIED Requirements

### Requirement: Requests tab
The Training Needs page SHALL offer a Requests tab after the Course & training lister. A request SHALL be an employee's tick on a Type of the course & training catalogue: one employee, one Type, the date ticked, and whether it is open or planned. The tab SHALL show open ticks in the catalogue's live folder structure, Category > Subject > Type. Its badge SHALL show the number of Types with open ticks.

#### Scenario: One tick per person per Type
- **WHEN** an employee has ticked a Type
- **THEN** that is one request, counted once for that person and that Type

#### Scenario: Summary
- **WHEN** a folder level is shown
- **THEN** a line above it shows the number of Types, distinct people and open ticks inside the current folder, after the filters

#### Scenario: Planned ticks left out
- **WHEN** a tick has been planned into a training
- **THEN** it is not counted, and a folder with only planned ticks is not listed

#### Scenario: Ticks on a hidden or deleted Type
- **WHEN** a ticked Type has "Show in catalogue" off
- **THEN** it is still listed, marked Hidden; and when a ticked Type no longer exists, its ticks are not shown

#### Scenario: Nothing asked
- **WHEN** there are no open ticks
- **THEN** the tab says no training has been asked for yet

#### Scenario: Open from a link
- **WHEN** the page is opened with `?tab=requests`
- **THEN** the Requests tab is shown at the top level of the folders

#### Scenario: Sample ticks
- **WHEN** saved request data has no ticks
- **THEN** a fixed set of sample ticks is loaded, each employee ticking a few Types they are allowed to see, so the tab has data until employees can tick themselves

### Requirement: Plan a training from a topic
Admins SHALL be able to start a new training from a ticked Type, with its folder, title and the people who ticked it already filled in. Saving it SHALL mark that Type's open ticks as planned.

#### Scenario: Plan
- **WHEN** an admin clicks "Plan a training" in a Type's view
- **THEN** the create flow opens with that Type's name as the title, that Category, Subject and Type already chosen, and every person with an open tick on it pre-picked in the People step as one "Requested: <Type>" pick, whatever filters are set in the view

#### Scenario: Change the people
- **WHEN** the admin removes that pick, unticks someone, or adds others in the People step
- **THEN** the training uses the people as edited

#### Scenario: Saved
- **WHEN** the admin saves the new training
- **THEN** every open tick on that Type is marked planned into it, the Type leaves the Requests tab, and folders left with no open ticks disappear

#### Scenario: Leave without saving
- **WHEN** the admin leaves the create flow without saving
- **THEN** the ticks stay open and the Type stays in the tab

#### Scenario: Trainers
- **WHEN** a trainer opens the Requests tab or a Type
- **THEN** they see the folders and people but no "Plan a training" action

### Requirement: Large request volumes
The Requests tab SHALL stay correct and usable with 5,000 employees and 15,000 open ticks.

#### Scenario: Correct counts at size
- **WHEN** there are 5,000 employees and 15,000 open ticks across many Types
- **THEN** every Type counts each person once, each Subject and Category counts each person once even if they ticked several Types inside it, and the summary totals match the ticks

#### Scenario: Bounded drawing
- **WHEN** a Type has 1,000 people or a folder holds many folders
- **THEN** at most one page of folders or people is drawn at a time

## ADDED Requirements

### Requirement: Folder drill-down
HR SHALL move through the Requests tab one folder at a time: Categories, then a Category's Subjects, then a Subject's Types, then a Type's people.

#### Scenario: Folder row
- **WHEN** a folder level is shown
- **THEN** each folder is one line with its name, the number of distinct people with open ticks inside it, how many folders with ticks it holds (Subjects or Types), a thin bar of the departments those people come from, and an open action, ordered by most people

#### Scenario: Go down a level
- **WHEN** HR opens a Category or a Subject
- **THEN** its Subjects or Types with open ticks are listed, and the address includes the folder so the level can be linked to

#### Scenario: Go up a level
- **WHEN** HR clicks the back button or uses the browser's Back
- **THEN** the level above is shown, with the same filters

#### Scenario: Path
- **WHEN** a level below the top is shown
- **THEN** a back button and one line with the folder path (for example "Technical Skills / Excel & Reporting") are shown, without repeating the folder name as a separate heading

#### Scenario: Many folders
- **WHEN** a level has more than 25 folders
- **THEN** the first 25 are shown with "Show 25 more"

#### Scenario: Folder gone
- **WHEN** the address names a folder that no longer has open ticks
- **THEN** the nearest level above that still has ticks is shown, with a short note

### Requirement: Find a type
HR SHALL be able to narrow the folders by search, by department and by how many people asked.

#### Scenario: Search
- **WHEN** HR types in the search at the top level
- **THEN** the folders are replaced by a flat list of Types whose name, or whose Subject or Category name, matches, or that were ticked by a person whose name or ID matches, each shown with its path, and the list updates shortly after typing stops

#### Scenario: Department filter
- **WHEN** HR picks a department
- **THEN** only people from that department are counted at every level, and folders with nobody from it are hidden

#### Scenario: People filter
- **WHEN** HR picks "Asked by 5 or more" or "Asked by 20 or more"
- **THEN** only Types with at least that many people, after the other filters, are counted and listed, and folders left with none are hidden

#### Scenario: No match
- **WHEN** nothing matches
- **THEN** the tab says no requests match and offers to clear the search and filters

### Requirement: People in a type
Opening a Type SHALL show the people who ticked it, once each, with an overview of who they are.

#### Scenario: Open a Type
- **WHEN** HR opens a Type
- **THEN** the view shows a back button, the path line, the Type's name once, and under it the number of people and the earliest date ticked, then its overview and its people

#### Scenario: Person row
- **WHEN** a Type's people are listed
- **THEN** each person is shown with an avatar of their initials, name, employee ID, department, designation and the date they ticked it

### Requirement: Type overview
A Type's view SHALL start with breakdowns of the people who ticked it: by department, by level and by month ticked. Each breakdown SHALL act as a filter on the people list.

#### Scenario: Breakdowns
- **WHEN** a Type is opened
- **THEN** it shows a bar for each department, each level (and "No level") and each month ticked, with the number of people in it, largest first for department and level and in date order for months; up to 6 bars each, with "+N more" opening the rest

#### Scenario: Click a bar
- **WHEN** HR clicks a bar
- **THEN** the people list shows only people in it, the bar is marked as selected, and the filter appears in the filter strip; clicking it again clears that filter

#### Scenario: Breakdowns follow other filters
- **WHEN** a filter from another breakdown or from the people filters is set
- **THEN** each breakdown counts only the people still shown by the other filters

### Requirement: Find a person in a type
HR SHALL be able to find people in a Type of any size by search, filters, sorting and pages.

#### Scenario: Search
- **WHEN** HR types a name or employee ID in the Type's search
- **THEN** only matching people are listed, shortly after typing stops

#### Scenario: Filters
- **WHEN** HR picks a department, level or cluster
- **THEN** only people in it are listed, each active filter shows in a strip with a way to remove it, and "Clear all" removes them all

#### Scenario: Sort
- **WHEN** HR picks an option in the Sort by dropdown
- **THEN** people are ordered by date ticked (earliest first, the default), by name, or by department then name

#### Scenario: Pages
- **WHEN** more than 25 people match
- **THEN** 25 are shown per page with page numbers, previous and next, and "Showing 26–50 of N"; changing the search, a filter or the sort goes back to page 1

#### Scenario: No match
- **WHEN** no person matches
- **THEN** the view says nobody matches and offers to clear the search and filters

## REMOVED Requirements

### Requirement: People behind a topic
**Reason**: Requests are ticks on catalogue Types, not free-text topics, so there are no topics to open.
**Migration**: Replaced by "Folder drill-down" and "People in a type". A Type's view shows the same people list and filters.

### Requirement: Find a topic
**Reason**: There are no free-text topics to search.
**Migration**: Replaced by "Find a type", which searches folder names and people and keeps the department and people filters.

### Requirement: Topic overview
**Reason**: The overview now belongs to a Type, and the wanted-by date no longer exists.
**Migration**: Replaced by "Type overview", with the month taken from the date ticked.

### Requirement: Find a person in a topic
**Reason**: People are found within a Type.
**Migration**: Replaced by "Find a person in a type", with the same search, filters, sort and pages, sorting by date ticked.
