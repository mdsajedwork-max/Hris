## Context

See proposal.md, under Why. The catalogue (`training/store.svelte.ts`) is two categories:
- **Common Training**, with subjects Soft Skills, IT Skills and Physio. Each Type has `seenBy.levels` when it is limited to fewer than all three levels.
- **Functional Training**, with one subject per cluster (`sub-fn-<clusterId>`, `seenBy.clusters`). Its Types have `seenBy.levels`.

Each Type points at a `courseId`, and courses are shared across Types (`seedCatalogue`, `training/seed.ts:230`). The store keeps a catalogue **draft** for lister edits, which are published from the lister.

Levels and clusters live in `groupStore` (`levels`, `designations: { name, level }`, `clusters` with `GroupRule`). A published cycle snapshots its `offerings`, so changing the catalogue never touches it.

## Goals / Non-Goals

**Goals:**
- A pure sheet → diff → apply pipeline (`tna/masterSheet.ts`) the UI only renders.
- Earlier cycles provably untouched.

**Non-Goals:**
- Reading .xlsx, which needs a library.
- Editing rows inside the preview; the source sheet is fixed and re-imported instead.

## Decisions

### 1. Parsing

`parseTab(text)`:
- detects the tab from the lower-cased header (exact column sets above);
- parses CSV with quotes;
- returns `{ tab, rows, problems, duplicates }`.

Cleaning:
- **Text:** cells are `trim().replace(/\s+/g, ' ')`.
- **Ticks:** `/^(y|yes|✓|1)$/i`.
- **Duplicates:** a key per tab: `normTopic(designation)`; `category|normTopic(title)`; or `cluster|normTopic(title)`.
- **Cluster:** matched to `groupStore.clusters` by name, ignoring case and spaces.
- **Category:** one of the three Common subjects.
- **Level:** matched to `groupStore.levels` by name.

The templates are `static/master-sheet/{designations,common,functional}.csv`, with a few sample rows each. The guide uses a `static/master-sheet/sample-*.csv` set that differs from the seed: one new course, one removed, one changed, one unmapped designation.

### 2. Diff

`diffSheet({ designations?, common?, functional? }, catalogue, groups, employees)`:
- **Offerings:** Types are keyed by `subjectId|courseKey`, where `courseKey` is the matched course id or `new:<normTopic(title)>`. The levels are compared as sets. A Type limited to all levels counts as levels = all.
- **Removed:** Types in the loaded subjects (only tabs provided) that aren't in the sheet. Already-inactive Types are ignored.
- **Designations:** new, and changed level.
- **Unmapped:** distinct `employees.designation` not in the resulting designation list, with headcounts.
- **Uncovered departments:** distinct `employees.department` that no cluster rule matches for any employee of that department (using `matches`).

### 3. Apply

`applySheet(diff, catalogue, designations)` returns the next `{ categories, courses, designations }`:
- new courses get `crs-<slug>`;
- new Types get `type-<subject>-<slug>` and are active;
- changed Types update `seenBy.levels` (undefined when all three levels);
- removed Types become `active: false`.

`trainingStore.applyCatalogue(categories, courses, note)` writes them live, discards any open catalogue draft first (after the dialog warns), and logs the note. `groupStore.setDesignations(list)` saves the designations.

**Target cycle:** a select of Draft cycles plus "New draft cycle" (`cycleStore.createCycle(today)`). It only labels the import ("Imported for 2027-2028"): Draft cycles read the live catalogue when published, and published and closed cycles keep their `offerings` snapshot.

### 4. UI

`MasterImport.svelte` is an inline panel (no modal), opened from a button on the Master data nav row:
1. Three file slots, each with its template link, plus "Use sample sheet", which only the guide shows.
2. The preview, as four collapsible divided lists with counts (Offerings by tab with New, Changed and Removed pills; Designations; Unmapped designations; Uncovered departments) and Problems.
3. The target-cycle select, and **Apply** with an inline confirm ("Apply to the catalogue for 2027-2028?").

Cancel is placed apart from Apply. Marker `data-guide="master-import"`.

### 5. Location condition

`GroupRule.locations: string[]`, defaulting to `[]` when reading stored rules. It counts in `hasConditions` and in `matches` (`e.location`). RuleEditor gets a Location value picker from `LOCATIONS`.

### 6. Guide

In act 1, after the catalogue step, a step opens the panel with the sample sheet loaded (`?view=lister&import=sample`, read by the TNA page) and points at the preview. Its text explains the diff and that nothing is applied. The next step's navigation closes it. The text is `{ en, bn }`.

## Risks / Trade-offs

- [Applying discards an unpublished catalogue draft] → the panel warns when a draft exists ("You have unpublished catalogue changes; applying the sheet discards them") before Apply.
- [Removed offerings switched off may surprise HR] → the preview lists them explicitly, and switching off keeps history. They can be switched back on in the lister.
