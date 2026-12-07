## Purpose

Gives learners one menu item for everything L&D offers them: their courses, their live trainings, and an Explore tab for optional courses and reference material, with notices and FAQ reachable without their own menu item.

## ADDED Requirements

### Requirement: One learner menu item for courses and library
The Learn menu SHALL NOT list Library. Courses & Trainings SHALL remain at `/learning-development/learn/courses` with three pill tabs: Courses, Trainings and Explore, each with its count. The Explore count SHALL be the optional courses plus the library items available to the acting person. Admin Manage → Library SHALL be unchanged.

#### Scenario: Menu
- **WHEN** an employee opens the Learn panel
- **THEN** the menu shows Courses & Trainings and does not show Library

#### Scenario: Admin library untouched
- **WHEN** an admin opens Manage → Library
- **THEN** the admin library page shows as before

### Requirement: No side panel
Courses & Trainings SHALL NOT show the amber side panel (Due soon, Coming up or New notices) on any tab; the tab content SHALL take the full width under the hero.

#### Scenario: Courses tab layout
- **WHEN** a learner opens any Courses & Trainings tab
- **THEN** no side panel is shown and the cards use the full width

### Requirement: Explore tab
The Explore tab (`?tab=explore`) SHALL have two pill views, each with its count:
- **Courses** (`?tab=explore`, default): optional published courses the learner is not in, with Request to join, as the old Browse tab (FDD FR-9.5);
- **Materials** (`?tab=explore&view=materials`): published library items addressed to the acting person (by department, category or designation), with search by title, an All / Favorites filter, a favorite star on each item kept per person, and an item view with its description and Open link or file (FDD FR-9.11).

`?tab=browse` SHALL open Explore → Courses.

#### Scenario: Old Browse link
- **WHEN** a learner opens `/learning-development/learn/courses?tab=browse`
- **THEN** the Explore tab shows with the Courses view

#### Scenario: Favorite a material
- **WHEN** a learner stars a material in Explore → Materials and picks Favorites
- **THEN** that material is listed, and it is still a favorite after reload

#### Scenario: Targeted material
- **WHEN** a library item is addressed only to the Sales department
- **THEN** it appears in Materials for a Sales employee and not for a Finance employee

### Requirement: Notices for learners
Circulars addressed to the acting person (by department, designation or everyone) SHALL be shown:
- in the Dashboard Needs-you panel, for those published in the last 14 days, newest first, at most 5, each opening the notices list;
- in a full notices list opened from a **Notices** link on Courses & Trainings (showing "N new" when some are from the last 14 days, else the count), those new ones marked New, newest first, filterable All or Circulars, showing title, category, date, body and the related link (FDD FR-9.12).

#### Scenario: New notice on the dashboard
- **WHEN** a circular addressed to the learner's department was published 3 days ago
- **THEN** the Dashboard Needs-you panel lists it with a Read action that opens the notices list

#### Scenario: Old notice
- **WHEN** a circular addressed to the learner was published 30 days ago
- **THEN** it is not in the Dashboard panel but is in the full notices list

### Requirement: FAQ for learners
The active FAQ entries, in their set order, SHALL open from a **Help** link in the Courses & Trainings header, each question expanding to its answer (FDD FR-8.2). The FAQ SHALL NOT be a tab.

#### Scenario: Open the FAQ
- **WHEN** a learner clicks Help on Courses & Trainings
- **THEN** the active FAQ entries show in order and a question opens to its answer

### Requirement: Old Library address redirects
Opening `/learning-development/learn/library` SHALL redirect: with `?tab=notices` to the notices list, with `?tab=faq` to the FAQ, otherwise to Explore → Materials.

#### Scenario: Old notices link
- **WHEN** a learner opens `/learning-development/learn/library?tab=notices`
- **THEN** they land on Courses & Trainings with the notices list open

#### Scenario: Old library link
- **WHEN** a learner opens `/learning-development/learn/library`
- **THEN** they land on Explore → Materials
