## Why

`LMS_TNA_Workflow_Plan.md` (HR Connect, LMS / Online TNA module) is the real plan for the system, and anything that conflicts with it goes. Its master data (§2 and Appendix A) defines:
- levels **Top / Mid / Junior** and **32 designations**;
- **17 cluster departments**;
- a training catalog of **Common Training** (Soft Skills, IT Skills, Physio, offered by level) and **Functional Training** (offered by cluster and level);
- **one course record with many offering rules** (§2.4, §7).

The app has drifted from this:
- levels are Upper / Mid / Low, and an earlier reseed cut the clusters to 5 and invented four catalog categories;
- the same training title in two places is two unrelated folders.

This is phase 1 of realigning L&D with the document. Cycles, approvals, the plan and delivery follow as their own changes.

## What Changes

- **Levels:** **Top / Mid / Junior** (replacing Upper / Mid / Low), seeded with the document's 32 designations (A.1). A designation not in the list stays unassigned, as the document's "Unmapped" queue. The mock employee master's short designations are renamed to the document's names (GM to General Manager, DGM to Deputy General Manager, AGM to Assistant General Manager, CTO to Director). Operator, which the document doesn't have, stays unmapped.
- **Clusters:** the document's **17 cluster departments** (§2.3), each with a department rule (`cluster_map`). The mock master's departments map to Sales, Factory, Accounts & Finance, HR (including L&D) and IT, and the other 12 start empty. **BREAKING:** this replaces the 5 clusters of the earlier reseed.
- **New: course records.** A course holds the title, in-house or external, competency type, duration and cost per head (the document's `course` table). Every Type in the course & training lister is a **placement** of a course (the document's offering):
  - adding a Type whose title matches an existing course places that course;
  - renaming a Type renames the course everywhere it's placed;
  - deleting the last placement removes the course.

  A Type's panel shows its course details and where else the course is placed. Course edits go through the catalogue draft, like every other lister edit.
- **Catalog:** **BREAKING:** the sample catalog becomes the document's Appendix A (A.2 and A.3):
  - **Common Training** has three Subjects, Soft Skills (32), IT Skills (12) and Physio (4). Each title is a Type whose Who can see lists its levels.
  - **Functional Training** has one Subject per cluster department, limited to that cluster, holding its titles with their levels.
  - A title listed in several places is **one course with several placements**.
- **Sample trainings:** the 25 sample trainings keep their IDs (so progress, attendance and certificates survive). They are retitled and placed under the closest document title, for example "Excel for Monthly Reporting" becomes a run of "Excel Essentials – Basic Level" in IT Skills.
- **Removed:** the four invented categories (Compliance, Leadership, Professional Skills, Technical Skills), the 5-cluster seed, and the Upper / Low level names.
- **Saved data:** saved training, group and request data from before this change is dropped and the new seed loads (a key bump, as earlier reseeds did). Sample ticks are seeded again on the new Types; annual plan slots start empty, as after a reset.

**Defaults chosen (recorded as assumptions):**
- A course's competency type is the category of its first placement (Soft Skills, IT Skills, Physio or Functional).
- Duration and cost per head start empty and can be edited.
- Offerings per cycle (§2.4 "for this cycle") wait for the cycle change (phase 2).

**Out of scope:** cycles and MDP lines (phase 2), supervisor and HR approval (phase 3), the cycle-based plan (phase 4), and the delivery loop and reports (phase 5).

## Capabilities

### New Capabilities

### Modified Capabilities
- `ld-tna-levels-clusters`: "Designation levels" and "Manage levels and clusters". Levels are Top / Mid / Junior, designations come from the document, and the 17 cluster departments are seeded with department rules.
- `course-lister`: adds course records with placements, course details in a Type's panel, and the sample catalogue following the document.

## Impact

- `src/lib/data/learning-development/tna/groups.ts`: `seedLevels`, `SEED_DESIGNATIONS` and `seedClusters` follow the document.
- `src/lib/data/learning-development/tna/groups.svelte.ts`: storage key bump.
- `src/lib/data/learning-development/employees.ts`: mock designations renamed to the document's names.
- `src/lib/data/learning-development/training/types.ts`: `Course`, `CourseType.courseId`, and `CatalogueDraft.courses`.
- `src/lib/data/learning-development/training/seed.ts`:
  - a catalog builder from compact Appendix A tables;
  - `seedCourses`;
  - the 24 trainings retitled and re-placed.
- `training/store.svelte.ts`:
  - `courses` saved, drafted and published with the folders;
  - add, rename and delete of Types keep courses in step;
  - a new `updateCourse`;
  - a storage key bump.
- `training/catalogueDraft.ts`: course detail changes in the change list.
- `src/lib/components/learning-development/FolderContents.svelte`: a "Course" section at the Type level.
- `requests/simulate.ts`: sample ticks weighted onto the new Types.
- `requests/store.svelte.ts`: storage key bump.
- `training/selfcheck.ts`: fixtures move to the new IDs and level names, plus new course asserts.
- No new dependencies.
- **Ordering:** modifies requirements from the unarchived `ld-tna-levels-clusters` and the course-lister changes, so archive those first.
