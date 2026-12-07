## RENAMED Requirements

- FROM: `### Requirement: Requests tab`
- TO: `### Requirement: Demand tab`

## MODIFIED Requirements

### Requirement: Demand tab
The Training Needs page SHALL offer a Demand tab after the Course & training lister, in place of the Requests tab. Demand SHALL be the lines of submitted MDPs (any status except Draft) in the Published TNA cycle; choosing among several cycles comes when cycles can be closed (P4). Lines SHALL use the employee details recorded on the MDP, even when the employee is no longer in the employee master. Catalogue lines SHALL be shown in the folder structure of the cycle's offerings as it was at publish, Category > Subject > Type. Additional lines SHALL be shown under an "Additional (not in catalogue)" folder whose subjects are In-house and External and whose types are the titles, matched ignoring case and extra spaces. The tab's badge SHALL show the number of Types with demand in the Published cycle.

#### Scenario: One line per person per Type
- **WHEN** an employee's submitted MDP has a line on a Type
- **THEN** that is one line, counted once for that person and that Type

#### Scenario: Summary
- **WHEN** a folder level is shown
- **THEN** a line above it shows the number of Types, distinct people and lines inside the current folder, after the filters

#### Scenario: Drafts left out
- **WHEN** an MDP is in Draft, or was taken back to Draft
- **THEN** its lines are not counted

#### Scenario: Catalogue changed after publish
- **WHEN** a Type was renamed, moved or deleted in the catalogue after the cycle was published
- **THEN** its lines are still listed under the name and folders it had at publish

#### Scenario: Additional lines
- **WHEN** two employees asked for "Power BI for sales" and "power bi for  sales" as External
- **THEN** both are counted under Additional (not in catalogue) / External / one type with 2 people

#### Scenario: Nothing asked
- **WHEN** the Published cycle has no submitted MDP
- **THEN** the tab says no MDP has been submitted in that cycle yet

#### Scenario: No cycle
- **WHEN** no cycle is Published
- **THEN** the tab says demand appears once a TNA cycle is published, linking to TNA Cycles

#### Scenario: Open from a link
- **WHEN** the page is opened with `?tab=demand`
- **THEN** the Demand tab is shown at the top level of the folders

#### Scenario: Old links
- **WHEN** the page is opened with `?tab=requests` or `?tab=plan`
- **THEN** the Levels tab is shown

### Requirement: Large request volumes
The Demand tab SHALL stay correct and usable with 5,000 employees and 25,000 submitted lines.

#### Scenario: Correct counts at size
- **WHEN** there are 5,000 employees and 25,000 submitted lines across many Types
- **THEN** every Type counts each person once, each Subject and Category counts each person once even if they chose several Types inside it, and the summary totals match the lines

#### Scenario: Bounded drawing
- **WHEN** a Type has 1,000 people or a folder holds many folders
- **THEN** at most one page of folders or people is drawn at a time

### Requirement: Folder drill-down
HR SHALL move through the Demand tab one folder at a time: Categories, then a Category's Subjects, then a Subject's Types, then a Type's people.

#### Scenario: Folder row
- **WHEN** a folder level is shown
- **THEN** each folder is one line with its name, the number of distinct people with demand inside it, how many folders with demand it holds (Subjects or Types), a thin bar of the departments those people come from, and an open action, ordered by most people

#### Scenario: Go down a level
- **WHEN** HR opens a Category or a Subject
- **THEN** its Subjects or Types with demand are listed, and the address includes the folder so the level can be linked to

#### Scenario: Go up a level
- **WHEN** HR clicks the back button or uses the browser's Back
- **THEN** the level above is shown, with the same filters

#### Scenario: Path
- **WHEN** a level below the top is shown
- **THEN** a back button and one line with the folder path (for example "Common Training / Soft Skills") are shown, without repeating the folder name as a separate heading

#### Scenario: Many folders
- **WHEN** a level has more than 25 folders
- **THEN** the first 25 are shown with "Show 25 more"

#### Scenario: Folder gone
- **WHEN** the address names a folder that has no demand
- **THEN** the nearest level above that still has demand is shown, with a short note

### Requirement: Find a type
HR SHALL be able to narrow the folders by search, by department and by how many people asked.

#### Scenario: Search
- **WHEN** HR types in the search at the top level
- **THEN** the folders are replaced by a flat list of Types whose name, or whose Subject or Category name, matches, or that were chosen by a person whose name or ID matches, each shown with its path, and the list updates shortly after typing stops

#### Scenario: Department filter
- **WHEN** HR picks a department
- **THEN** only people from that department are counted at every level, and folders with nobody from it are hidden

#### Scenario: People filter
- **WHEN** HR picks "Asked by 5 or more" or "Asked by 20 or more"
- **THEN** only Types with at least that many people, after the other filters, are counted and listed, and folders left with none are hidden

#### Scenario: No match
- **WHEN** nothing matches
- **THEN** the tab says no demand matches and offers to clear the search and filters

### Requirement: People in a type
Opening a Type SHALL show the people who chose it on a submitted MDP, once each, with an overview of who they are. Their department, designation, level, cluster, business and location SHALL be the ones recorded on their MDP when it was submitted.

#### Scenario: Open a Type
- **WHEN** HR opens a Type
- **THEN** the view shows a back button, the path line, the Type's name once, and under it the number of people and the earliest date submitted, then its overview and its people

#### Scenario: Person row
- **WHEN** a Type's people are listed
- **THEN** each person is shown with an avatar of their initials, name, employee ID, department, designation and the date their MDP was submitted

#### Scenario: Additional type
- **WHEN** HR opens a type under Additional (not in catalogue)
- **THEN** each person row also shows their justification

### Requirement: Type overview
A Type's view SHALL start with breakdowns of the people who chose it: by department, by level, by business, by location and by month submitted. Each breakdown SHALL act as a filter on the people list.

#### Scenario: Breakdowns
- **WHEN** a Type is opened
- **THEN** it shows a bar for each department, each level, each business, each location and each month submitted, with the number of people in it, largest first except months, which are in date order; up to 6 bars each, with "+N more" opening the rest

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
- **WHEN** HR picks a department, level, cluster, business or location
- **THEN** only people in it are listed, each active filter shows in a strip with a way to remove it, and "Clear all" removes them all

#### Scenario: Sort
- **WHEN** HR picks an option in the Sort by dropdown
- **THEN** people are ordered by date submitted (earliest first, the default), by name, or by department then name

#### Scenario: Pages
- **WHEN** more than 25 people match
- **THEN** 25 are shown per page with page numbers, previous and next, and "Showing 26–50 of N"; changing the search, a filter or the sort goes back to page 1

#### Scenario: No match
- **WHEN** no person matches
- **THEN** the view says nobody matches and offers to clear the search and filters

## REMOVED Requirements

### Requirement: Plan a training from a topic
**Reason**: Demand is now lines of submitted MDPs. The TNA plan schedules a line only after supervisor and HR approval, and plans batches only from the approved lines of a closed cycle (doc §5, §6). Planning a training straight from demand conflicts with that.
**Migration**: The Demand view is read-only, with no Plan action and no "planned" pills. Trainings already created keep their participants. Planning from approved demand returns as cycle batches in P5.
