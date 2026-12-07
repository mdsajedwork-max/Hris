## Purpose

The annual training plan turns training needs into a year of planned trainings and courses per catalogue Type. It shows how many trainings and courses each Type needs, how many employees they cover, when they run, and how the year is going against the plan.

## ADDED Requirements

### Requirement: Plan slots
A plan slot SHALL be one planned instructor-led batch or one planned course, for one catalogue Type, in one month of one plan year. An instructor-led slot SHALL have a number of seats. A slot SHALL be linked to at most one training, and a training to at most one slot. Slots SHALL be kept with the training requests and survive reloads.

#### Scenario: Slot contents
- **WHEN** a slot is added
- **THEN** it records its year, its Type, its kind (instructor-led or e-learning), its month, and for instructor-led its seats

#### Scenario: Older data
- **WHEN** saved data from before plan slots is loaded
- **THEN** there are no slots, and nothing else changes

#### Scenario: Type removed from the catalogue
- **WHEN** a slot's Type no longer exists in the live catalogue
- **THEN** the slot stays saved but is not listed or counted in any figure

### Requirement: Annual plan tab
The Training Needs page SHALL offer an Annual plan tab after Requests. It SHALL show one plan year at a time: totals, a month strip, and a list of Types.

#### Scenario: Default year
- **WHEN** the tab opens without a year in the address
- **THEN** it shows next year from September onward, and this year before September; the year dropdown lists this year, next year and every year with slots

#### Scenario: Totals
- **WHEN** the tab is open
- **THEN** the page header shows, for the year: instructor-led trainings planned, courses planned, seats, people covered of people asked with the share of all staff, and slots with a training of all slots

#### Scenario: Tab count
- **WHEN** the tabs are shown
- **THEN** the Annual plan tab's badge shows the number of slots planned in the shown year on Types in the live catalogue, matching the header's trainings plus courses

#### Scenario: Month strip
- **WHEN** the tab is open
- **THEN** a strip of the twelve months shows, for each month, slots with a training of slots planned, and marks a month that has passed with slots still without a training

#### Scenario: Type list
- **WHEN** the tab is open
- **THEN** each listed Type is one row with its name, folder path, its slots (instructor-led count and course count), the months they run, people asked, people covered, the gap or "N more batches needed", and how many slots have a training

#### Scenario: Planned in another year
- **WHEN** a listed Type also has slots in another plan year
- **THEN** its row notes "also planned in <year>", because open ticks have no year and count in every year their Type is planned

#### Scenario: Show and sort
- **WHEN** HR picks a Show option (Requested or planned, the default; Planned; Not planned yet; Behind; Whole catalogue), a category, a sort (Biggest gap, the default; Most asked; Name; Earliest month) or types in the search
- **THEN** the list shows only matching Types in that order; all filters are dropdowns

#### Scenario: Pages
- **WHEN** more than 25 Types are listed
- **THEN** the first 25 show with "Show 25 more"

#### Scenario: Address
- **WHEN** the page is opened with `?tab=plan`, optionally with `&year=` and `&type=`
- **THEN** the Annual plan tab shows that year, with that Type's panel open; switching tabs keeps the address in step

### Requirement: Plan a Type
HR SHALL plan a Type in a side panel: see its figures, add slots, and edit or remove slots that have no training yet.

#### Scenario: Open the panel
- **WHEN** HR opens a Type from the list or comes from "Plan" in the Requests tab
- **THEN** a side panel shows the Type's name, folder path, people asked, people covered, the gap, "N more batches needed" when there is a gap, people enrolled and completed in its linked trainings, and its slots in month order

#### Scenario: Add slots
- **WHEN** HR picks a kind, how many, a starting month and (for instructor-led) seats each, and clicks Add
- **THEN** that many slots are added for the Type and year, spread evenly across the months from the starting month, and the figures update at once

#### Scenario: Preview before adding
- **WHEN** HR changes the kind, how many, the starting month or the seats
- **THEN** a line shows the months the slots will run in and how many people they would cover, before anything is added

#### Scenario: Default seats
- **WHEN** HR adds instructor-led slots to a Type with a gap
- **THEN** seats each default to the gap divided by how many, rounded up; with no gap they default to 25

#### Scenario: Edit or remove a slot
- **WHEN** HR opens a slot that has no training yet
- **THEN** they can change its kind, month and seats and save, or remove it; Remove is kept apart from Save, and a slot with a training cannot be edited or removed until it is unlinked

### Requirement: Coverage
Coverage SHALL be calculated from the slots, the ticks and the linked trainings, never typed in, and SHALL count each person once.

#### Scenario: People asked
- **WHEN** a Type is shown for a plan year
- **THEN** people asked are the distinct people with an open tick on it, plus the people whose tick was planned into a training linked to one of its slots that year

#### Scenario: An open course covers everyone
- **WHEN** a Type has an e-learning slot without a training in the year
- **THEN** it covers everyone who asked, and it shows "open" instead of seats

#### Scenario: A course with a training covers its people
- **WHEN** an e-learning slot has a linked training
- **THEN** it counts the people placed in that training, not everyone who asked

#### Scenario: Seats cap instructor-led coverage
- **WHEN** a Type has no e-learning slot without a training in the year
- **THEN** its capacity is the seats of its instructor-led slots without a training plus the people placed in its slots with a training (of either kind), it covers the smaller of capacity and people asked, and a gap shows how many more batches of its usual seats would close it

#### Scenario: Who is covered first
- **WHEN** a Type has more people asking than capacity
- **THEN** people already placed in the year's trainings linked to the Type's slots are covered first; the rest come from people with open ticks, in tick order (earliest tick first, then employee ID), the same order used to fill the People step of a training created from a slot

#### Scenario: No asks
- **WHEN** a Type has slots but nobody asked (for example compliance training)
- **THEN** its row shows its seats instead of covering zero

#### Scenario: Counted once
- **WHEN** a person is in two batches of a Type, or asked for several Types
- **THEN** they count once per Type, and once in the year's people covered and people asked; seats and people are never added together

### Requirement: Create a training from a slot
HR SHALL create the real training for a slot with the existing course form, filled in from the slot, and saving it SHALL link the training to the slot.

#### Scenario: Create
- **WHEN** an admin clicks "Create training" on a slot without a training
- **THEN** the course form opens with the slot's kind, the Type's name as the title, the Type's folder chosen, the people waiting in tick order pre-picked as one "Requested: <Type>" pick (everyone for a course, up to the seats for a batch), and dates in the slot's month, or in the current month when the slot's month has passed (starting no earlier than today; a course runs to 31 Dec of that year)

#### Scenario: Linked on save
- **WHEN** the admin saves that training, as a draft or published
- **THEN** it is linked to the slot, the slot shows the training's code, title and status, and the open ticks on the Type of the people in it are marked planned

#### Scenario: Different folder or kind chosen
- **WHEN** the admin changes the training's Type or kind in the form before saving
- **THEN** the training is saved without being linked, and the form said so before saving

#### Scenario: Slot already has a training
- **WHEN** the create link is opened for a slot that already has a training or no longer exists
- **THEN** the form opens as a plain new training, without the slot's details and without linking on save

#### Scenario: Next slot fills the next people
- **WHEN** a second slot of the same Type is created after the first was saved
- **THEN** its People step starts with the next people waiting, not those already placed

### Requirement: Link and unlink trainings
HR SHALL link an existing training of the Type to a slot, and unlink a training from its slot.

#### Scenario: Link existing
- **WHEN** HR picks a training of this Type that no slot holds from "Link an existing training"
- **THEN** it is linked to the first slot without a training of the same kind in the plan year, and the open ticks on this Type of the people in it (its participants once published, otherwise the people its audience picks) are marked planned

#### Scenario: No matching slot
- **WHEN** no slot of the training's kind without a training exists in the plan year
- **THEN** a slot of that kind is added in the plan year, in the training's start month if it starts that year, otherwise in the default month (the current month this year, January for a later year), and the training is linked to it

#### Scenario: Unlink
- **WHEN** HR unlinks a training from its slot
- **THEN** the slot has no training again; if the training has no participants yet (a draft or pending training never published), the ticks planned into it are reopened, otherwise they stay planned

### Requirement: Plan against actual
The plan SHALL show how the year is going against it, worked out from the linked trainings and progress.

#### Scenario: Created and behind
- **WHEN** a slot has a linked training
- **THEN** it counts as created; when its month has passed (not counting the current month) with no training, it shows as Behind

#### Scenario: Enrolled and completed
- **WHEN** a Type's linked trainings have participants and progress
- **THEN** enrolled is the distinct participants of its published or archived linked trainings, and completed is those of them with a completed progress record in any of its linked trainings; drafts count as created with no one enrolled

### Requirement: Plan roles
Only admins SHALL change the plan.

#### Scenario: Admin
- **WHEN** an admin opens the Annual plan tab
- **THEN** they can add, edit, remove, create, link and unlink

#### Scenario: Trainer
- **WHEN** a trainer opens the Annual plan tab
- **THEN** they see the totals, months, Types, panels and figures, without any action that changes the plan

### Requirement: Plan at size
The annual plan SHALL stay correct and usable at 5,000 employees, 15,000 ticks and 600 slots.

#### Scenario: Correct at size
- **WHEN** there are 5,000 employees, 15,000 ticks and 600 slots
- **THEN** every Type's asked and covered count each person once, the year's totals are unions of people, and they match the ticks and slots

#### Scenario: Bounded drawing
- **WHEN** many Types are listed
- **THEN** at most one page of Types is drawn at a time
