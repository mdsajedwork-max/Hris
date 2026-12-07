# ld-course-batches Specification

## Purpose
Lets the L&D Admin tell running, upcoming and past trainings apart, and rerun a past course for new people in a new date window without mixing it with the earlier cohort.

## Requirements

### Requirement: Timing filter
Trainings SHALL be classed by their date window against today:
- **Upcoming:** not started.
- **Running:** covers today.
- **Ended:** finished, or archived.

The Trainings list, the Course Builder list and the Overview Courses tab SHALL offer an All / Running / Upcoming / Ended filter and show the timing on each item.

#### Scenario: Ended filter
- **WHEN** the admin selects Ended
- **THEN** only trainings whose window is over or that are archived are shown

### Requirement: New batch
Published and archived trainings SHALL offer "New batch". It SHALL create a draft copy with the same content, rules, trainer and certificate settings, with these changes:
- the title gets a " · Batch n" suffix;
- it gets a new code;
- dates and participants are empty;
- it is linked to the original course.

It SHALL then open the wizard at the People step. The original training and its progress, certificates and attendance SHALL be unchanged.

#### Scenario: Rerun an archived course
- **WHEN** the admin clicks New batch on archived "Fire Safety" and launches it to 20 new people
- **THEN** "Fire Safety · Batch 2" is published with those 20 people, and the archived course keeps its earlier results

#### Scenario: Batches grouped
- **WHEN** the admin opens the analytics of a course that has batches
- **THEN** the batches are listed together with their own figures
