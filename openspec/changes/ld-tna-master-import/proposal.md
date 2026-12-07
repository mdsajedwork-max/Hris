## Why

Doc §12 says the year starts with HR uploading the Training Offering & Designation **Master Sheet**:
1. It has three tabs: Designations, Common Training and Functional Trainings.
2. The system trims and de-duplicates the rows, matches titles to existing courses (ignoring case) and creates new ones.
3. It previews a diff of new, changed and removed offerings, plus unmapped ERP designations and departments.
4. The admin confirms the result for the selected cycle, without touching earlier cycles.

Today:
- Levels, clusters and the catalogue can only be edited by hand.
- The only import is a 4-column folder CSV, with no designations, no level ticks per course, no diff and no target cycle.
- Doc open question 2 (should Factory map by department or by work location?) can't be answered either way, because cluster rules have no location condition.

This is phase G3 of the doc-gap plan.

## What Changes

- **New: Import Master Sheet**, on Master data in Training Needs Analysis:
  - It takes three CSV files in one dialog: one per tab of the sheet, each recognised by its header. Each tab has a downloadable template:
    - **Designations:** Designation, Level;
    - **Common Training:** Category (Soft Skills, IT Skills or Physio), Training Title, Top, Mid, Junior (tick as `Y`/`✓`);
    - **Functional Trainings:** Cluster Department, Training Title, Top, Mid, Junior.
  - Any tab can be left out.
- **Cleaning:**
  - cells are trimmed, with inner spaces collapsed;
  - duplicate rows are dropped and counted (doc §10: the duplicate "Business Leadership Programme – Top");
  - titles are matched to existing courses ignoring case and extra spaces, and new titles become new courses;
  - unknown levels, categories or clusters are listed as problems by row and skipped.
- **Preview before anything changes:**
  - offerings **new**, **changed** (levels differ) and **removed** (in the catalogue but not in the sheet), by tab;
  - designations new or changed level;
  - **ERP designations in the employee master that the sheet doesn't map**;
  - **departments that no cluster rule covers**;
  - problem rows.
- **Confirm:**
  - The admin picks the **target cycle** among Draft cycles; a "New draft cycle" option creates one.
  - Confirming applies the designations and the catalogue changes. Removed offerings are switched off (hidden), not deleted, so history and earlier cycles keep them.
  - It records "Imported for <period>" in the catalogue history.
  - Published and closed cycles keep their offerings, as their snapshots are untouched. The target cycle offers the new catalogue when it is published.
- **Cluster rules gain a Location condition** next to Department, Employment type, Designation and Category. Factory can then be mapped by work location (doc question 2).
- **Guide:** a step in act 1 shows Import Master Sheet and its preview, in English and Bangla. It opens the dialog with the sample sheet but doesn't apply it.

## Capabilities

### New Capabilities
- `ld-tna-master-import`: the three-tab Master Sheet import: templates, cleaning, the diff preview including unmapped designations and departments, problems, the target draft cycle, and applying it without touching published or closed cycles.

### Modified Capabilities
- `ld-tna-levels-clusters`: "Group rules" adds the Location condition.
- `ld-demo-guide`: adds the guide step for the import.

## Impact

- **Data:**
  - `tna/masterSheet.ts` (new, pure): CSV parsing per tab, cleaning, `diffSheet(sheet, catalogue, designations, employees, clusters)`, `applySheet(...)` returning the new catalogue and designations;
  - `tna/groups.ts`: `GroupRule.locations`;
  - `groups.svelte.ts`: `setDesignations`;
  - `training/store.svelte.ts`: `applyCatalogue(categories, courses, note)`.
- **UI:**
  - `components/learning-development/needs/MasterImport.svelte` (dialog panel: files, preview, target cycle, confirm);
  - a button on the TNA page's Master data views;
  - RuleEditor gets the Location picker;
  - `static/` sample CSVs for the templates and the guide.
- **Self-check:** `training/selfcheck.ts`.
- No new dependencies (CSV only; reading .xlsx would need a library).
- **Ordering:** after `ld-tna-admin-notices`.
