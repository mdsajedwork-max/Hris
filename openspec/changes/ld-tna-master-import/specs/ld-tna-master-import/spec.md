## Purpose

The Training Offering & Designation Master Sheet import (doc §12): HR loads the three tabs, sees exactly what would change and what is unmapped, and applies it for the coming cycle without touching earlier ones.

## ADDED Requirements

### Requirement: Import Master Sheet
The Master data section of Training Needs Analysis SHALL offer **Import Master Sheet** to the L&D Admin. It SHALL take up to three CSV files in one step. Each file SHALL be recognised by its header row:
- **Designations:** Designation, Level;
- **Common Training:** Category, Training Title, Top, Mid, Junior;
- **Functional Trainings:** Cluster Department, Training Title, Top, Mid, Junior.

Each tab SHALL have a downloadable template. A file whose header matches none SHALL be refused with "This file doesn't match a Master Sheet tab". A level column counts as ticked for `Y`, `Yes`, `✓` or `1`, ignoring case.

#### Scenario: Three files
- **WHEN** HR selects Designations.csv, Common.csv and Functional.csv
- **THEN** each is recognised by its header and the preview opens

#### Scenario: Wrong file
- **WHEN** HR selects a CSV with the header Name, Email
- **THEN** it is refused with "This file doesn't match a Master Sheet tab"

### Requirement: Cleaning
Every cell SHALL be trimmed, with repeated inner spaces collapsed. Repeated rows within a tab SHALL be dropped and counted. A title SHALL match an existing course ignoring case and extra spaces, and an unmatched title SHALL become a new course. A row with an unknown level, category (other than Soft Skills, IT Skills or Physio) or cluster department, or with no level ticked, SHALL be listed as a problem with its row number and reason, and skipped.

#### Scenario: Trailing space
- **WHEN** the Designations tab has "Officer " with level Junior
- **THEN** it is read as "Officer"

#### Scenario: Duplicate row
- **WHEN** the Common Training tab lists "Business Leadership Programme" for Top twice
- **THEN** it is counted once and the preview says 1 duplicate row was dropped

### Requirement: Preview
Before anything changes, the import SHALL show:
- **Offerings:** for Common Training and Functional Trainings, those **new** (not in the catalogue), **changed** (different levels), and **removed** (in the catalogue but not in the sheet), with counts and lists.
- **Designations:** new ones, and those whose level changes.
- **Unmapped designations:** designations used in the employee master that the sheet's Designations tab doesn't map.
- **Uncovered departments:** departments in the employee master that no cluster rule covers.
- **Problems:** the problem rows and the duplicates dropped.

A tab not loaded SHALL leave its part unchanged and say so.

#### Scenario: Diff
- **WHEN** the sheet adds "Data Storytelling" for Mid and Junior under IT Skills and drops "Lotus Notes Basics"
- **THEN** the preview lists Data Storytelling as new and Lotus Notes Basics as removed under Common Training

#### Scenario: Unmapped designation
- **WHEN** the employee master has designation "Area Coordinator" and the Designations tab doesn't list it
- **THEN** the preview lists "Area Coordinator" under unmapped designations with how many people hold it

### Requirement: Apply for a cycle
To apply, the admin SHALL choose a **target cycle** among the Draft cycles, or **New draft cycle**, which creates one with the defaults. Confirming SHALL:
- set the designations' levels;
- add new courses and offerings and update changed offerings' levels;
- switch off (hide) removed offerings rather than delete them;
- record "Imported for <period>" with the counts in the catalogue history.

Published and closed cycles SHALL keep their offerings unchanged. The target cycle SHALL offer the imported catalogue when it is published. Cancelling the preview SHALL change nothing.

#### Scenario: Earlier cycle untouched
- **WHEN** HR applies a sheet that removes "Lotus Notes Basics" while the 2026-2027 cycle is published
- **THEN** 2026-2027 still offers it, and the 2027-2028 draft will not

#### Scenario: Cancel
- **WHEN** HR closes the preview without confirming
- **THEN** levels, designations and the catalogue are unchanged
