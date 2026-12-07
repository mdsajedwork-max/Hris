# ld-participants-body Specification

## Purpose
Makes the body of the Participants page look and read like the other L&D desk pages (fact tiles, titled sections, avatar rows, soft status pills, tables), without changing how attendance works.

## Requirements

### Requirement: Detail header and figures
Opening a live training (`?training=<id>`) SHALL show its title, a muted line (code, participants, sessions, trainer) and four fact tiles: participants, sessions held (of the total), attendance rate (Present or Late out of marked cells of held sessions) and completed (people who attended every session). With nothing marked, the rate SHALL read "—".

#### Scenario: Figures for a training
- **WHEN** a training has 10 participants, 2 of 3 sessions held, and 16 of 20 held cells marked Present or Late
- **THEN** the tiles read 10 participants, "2 of 3" sessions held and an 80% attendance rate

#### Scenario: Nothing marked
- **WHEN** no cell is marked yet
- **THEN** the attendance rate reads "—"

### Requirement: Titled sections
The detail view SHALL present its content in sections, each with a bold title and a muted one-line subtitle: "Attendance by session" (a column chart of the rate per session), "Attendance" (the grid) and "Bulk upload". With no attendance marked, the chart section SHALL say so instead of drawing an empty chart.

#### Scenario: Chart empty state
- **WHEN** no attendance is marked
- **THEN** "Attendance by session" reads "No attendance marked yet." and no chart is drawn

### Requirement: Attendance grid appearance
Each grid row SHALL start with an initials avatar, then the name, ID and department. Marks SHALL be shown as soft pills reading Present, Late or Absent, and an unmarked held cell as a dashed "—". "All present" SHALL be a visible outlined button in the session header of each held session. Sessions after today SHALL read "Upcoming" and their cells SHALL appear locked. The marking behavior (click to cycle, All present, row totals) SHALL be unchanged. Colour SHALL never be the only cue: the pill text carries the status.

#### Scenario: Cycling a cell
- **WHEN** the user clicks an unmarked cell of a held session three times
- **THEN** it reads Present, then Late, then Absent

#### Scenario: Upcoming session
- **WHEN** a session is dated after today
- **THEN** its column reads "Upcoming" and its cells cannot be changed

### Requirement: Bulk upload section
The upload block SHALL sit under its own section title and use the same outlined buttons as the rest of the app for Template and Upload CSV. Applied-row counts and rejected rows SHALL be listed as before.

#### Scenario: Rejected rows
- **WHEN** an uploaded CSV has a row with an unknown employee ID
- **THEN** the row is listed with its line number and reason and is not applied

### Requirement: Training list as a table
With no training selected, the Attendance tab SHALL list live trainings in a bordered table: training (linking to it, with code and kind), a held-session progress bar, participants, sessions held, sessions marked, sessions upcoming and people completed. A row's link SHALL open that training's detail view. With no live trainings it SHALL say "No live trainings are published yet."

#### Scenario: Open from the list
- **WHEN** the user clicks a training's title in the list
- **THEN** the address becomes `?training=<id>` and its detail view opens

### Requirement: Hours report sections
The Hours report SHALL use the same section title and subtitle pattern, and its By-person table SHALL start each row with the initials avatar. Its content, filters and CSV exports SHALL be unchanged.

#### Scenario: Person row
- **WHEN** the By-person table lists an employee
- **THEN** their row shows an avatar, name and ID, department, designation, sessions and hours
