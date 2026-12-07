Order: every task leaves `npm run check` and the self-check green.

## 1. Rules

- [x] 1.1 Add `tna/masterSheet.ts` parsing and cleaning (design 1). Verify with self-check asserts:
  - each tab is recognised by its header, and a wrong header is refused;
  - "Officer " is trimmed;
  - a duplicate row is dropped and counted;
  - unknown levels, categories or clusters are problems with row numbers;
  - the tick values `Y`, `✓` and `1` count.
- [x] 1.2 `diffSheet` and `applySheet` (design 2–3). Verify with self-check asserts:
  - new, changed and removed offerings against the seed catalogue;
  - unmapped designations with headcounts;
  - uncovered departments;
  - apply adds courses and Types, updates levels, and switches off removed Types;
  - a published cycle's `offerings` is unchanged after apply.
- [x] 1.3 Add the Location condition (design 5). Verify with self-check asserts that a Location rule matches by work location, and that stored rules without `locations` still load.

## 2. UI

- [x] 2.1 `MasterImport.svelte`: file slots, templates, preview, target cycle, draft warning, Apply with inline confirm (design 4); the static templates and sample sheet; `applyCatalogue` and `setDesignations`. Verify `npm run check` passes.
- [x] 2.2 RuleEditor Location picker. Verify `npm run check` passes.

## 3. Guide

- [x] 3.1 The import step with the sample sheet, in English and Bangla (design 6). Verify with self-check asserts that the step has both languages.

## 4. Checks

- [x] 4.1 Run `npm run check` and the self-check (temporary `.selfcheck-run.mjs`, deleted afterwards). Both must pass with no warnings.
- [ ] 4.2 Browser check by the user:
  - load the three templates and see the preview;
  - see the problems and the unmapped list;
  - apply to a new draft cycle, and see the published cycle unchanged;
  - set a Location rule;
  - see the guide's import step.
