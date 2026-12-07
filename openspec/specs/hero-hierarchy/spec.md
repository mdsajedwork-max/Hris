# hero-hierarchy Specification

## Purpose
Keeps the page hero on Learning & Development and Off boarding pages readable in the right order (where am I, which page, what it is for, what needs me) with the page title as the strongest element and no more than a few headline figures.

## Requirements

### Requirement: Reading order and sizes
The hero SHALL present, top to bottom:
1. an optional context line, small uppercase muted text;
2. the page title;
3. an optional detail line;
4. a one-line description;
5. an optional quote or slot;
6. the headline figures;
7. an optional secondary figures line;
8. an optional call to action.

The title SHALL be the largest text in the hero. Headline figure values SHALL be smaller than the title.

#### Scenario: Title outranks figures
- **WHEN** any L&D or Off boarding page with figures is open
- **THEN** the page title is set larger than every headline figure

### Requirement: Context line
Every Learning & Development hero SHALL show a context line naming the module and panel: "Learning & Development · Learn", "· Teach" or "· Manage". Every Off boarding desk hero SHALL show "Off boarding". The course player and test page SHALL show the trail "Courses & Trainings › Course" and "Courses & Trainings › Test".

#### Scenario: Same name in two panels
- **WHEN** a user opens the Library in Learn and then the Library in Manage
- **THEN** the context lines read "Learning & Development · Learn" and "Learning & Development · Manage"

### Requirement: One-line description
The hero description SHALL be one sentence of at most about 90 characters, written for the user. It SHALL NOT contain system, implementation or sample-data notes.

#### Scenario: No sample-data note
- **WHEN** an admin opens Learning Overview
- **THEN** the description does not mention simulated or sample data

### Requirement: At most four headline figures
A hero SHALL show at most four headline figures. A figure counting what needs the viewer SHALL come first and be labelled "Need you". Further figures SHALL appear as one small secondary line ("value label · value label"). Headline figures SHALL be numbers or percentages; dates, statuses and rank labels SHALL NOT be headline figures.

#### Scenario: Overview with seven figures
- **WHEN** an admin opens Learning Overview
- **THEN** four headline figures show, and the other three appear in the secondary line

#### Scenario: Course page
- **WHEN** a learner opens a course
- **THEN** the due date and status appear in the detail line, not as headline figures

### Requirement: Item details in the detail line
On item pages (course player, test page), category, code, trainer, due date and status SHALL appear in the detail line under the title, not in the description slot.

#### Scenario: Course details
- **WHEN** a learner opens Code of Conduct Essentials
- **THEN** the detail line reads like "Compliance · CRS-2026-001 · Farhana Haque · Complete by 10 Nov 2026"

### Requirement: Dashboard quote placement
On the learner dashboard, the daily quote SHALL sit directly under the description, before the figures, and SHALL be styled smaller than the description.

#### Scenario: Quote before figures
- **WHEN** a learner opens My Learning
- **THEN** the quote appears above the headline figures
