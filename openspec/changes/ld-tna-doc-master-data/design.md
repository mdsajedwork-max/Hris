## Context

See proposal.md (Why). The current state that shapes the approach:
- The catalogue is `trainingStore.categories`: Category → Subject → Type (`CourseType { id, name, active, seenBy? }`). Lister edits go to a `CatalogueDraft { categories, placements }`, and publishing replaces live.
- Many readers use `CourseType.name` directly: the requests tree, the annual plan, ticks, the create form's prefill, CSV export and the change list.
- `SeenBy { levels, clusters }` already limits a folder to level and cluster ids from Training Needs.
- Saved data is versioned by storage key. Earlier reseeds bumped the key and dropped old data with no migration.

## Goals / Non-Goals

**Goals:**
- Course records shared by several Types, with no change for code that only reads `CourseType.name`.
- A seed that can be checked against Appendix A by eye: one compact table row per sheet row.

**Non-Goals:**
- Course codes, providers or per-cycle offerings: these wait for the cycle change (phase 2).
- A course list screen of its own. Courses are reached through their Types.
- Migrating saved data.

## Decisions

1. **Store courses beside the folders.** `trainingStore.courses: Course[]` is saved with the categories, and `CatalogueDraft.courses` is copied on the first edit, published and discarded with the folders. `CourseType` gains `courseId`.
   - *Alternative:* course fields on each Type. Rejected: a repeated title would hold two copies that drift apart, which is what §2.4 rules out.

2. **Keep `CourseType.name` as a synced copy of the course title.** Add, rename and import write both, and rename updates every placement in the draft.
   - *Alternative:* look the name up from the course on every read. Rejected: it touches every reader listed above for no behaviour gain.

3. **Match titles with `sameName`** (ignoring case and extra spaces), the rule folders already use.
   - `addType` reuses the matching course, or creates one with `uid('crs')`.
   - `renameType` is refused with "A course with this name exists" when another course holds the new title. The existing per-subject duplicate check stays.
   - `deleteType` drops the course when no placement points to it any more.
   - `importCatalogue` goes through `addType`, so it reuses courses with no extra code.

4. **Competency type from the subject.** A Subject named Soft Skills, IT Skills or Physio gives that type, and any other Subject gives Functional. It is set when a course is created and shown read-only.
   - *Alternative:* an editable field. Not needed in phase 1: the sheet fixes it per section.

5. **`updateCourse(courseId, patch)`** edits in-house/external, duration and cost per head in the draft. `changes()` compares the draft courses with live ones and adds "Course details changed: <title>" when a detail differs. A course that is added or removed together with a Type adds no line of its own.

6. **Course section in FolderContents at the Type level.** It shows the title and competency type, a select for In-house/External, number fields for duration (hours) and cost per head, and "Also placed in" with the paths of the other placements. It follows the existing panel style (rounded-xl bordered list, divided rows), and the fields save on change, like Who can see.

7. **Seed from compact tables in `seed.ts`.**
   - Common rows are `[title, levels]`, where levels is a string of `T`, `M` and `J` from the sheet's ticks. Functional rows are grouped by cluster id.
   - The builder makes:
     - categories `cat-common` and `cat-functional`;
     - subjects `sub-soft`, `sub-it` and `sub-physio`, plus `sub-fn-<clusterId>` with `seenBy { levels: [], clusters: [clusterId] }`;
     - Types `type-<subject>-<slug>` with `seenBy.levels` (dropped when all three levels are ticked);
     - courses `crs-<slug>`, one per distinct title.
   - The sample trainings keep their ids and take their new Type's ids and course title (the mapping is in the proposal's notes and tasks).
   - *Alternative:* a CSV string fed through `parseCatalogueCsv`. Rejected: the CSV has no level ticks or course fields.

8. **Master data ids.** Levels are `top`, `mid` and `junior`. Clusters keep the 17 ids from the earlier 17-cluster seed (`finance`, `admin`, `architecture`, `brand`, `bd`, `civil`, `event`, `export`, `factory`, `fps`, `hr`, `audit`, `it`, `ops`, `sales`, `security`, `supply`). Rules: finance gets [Finance], factory [Factory], hr [HR, L&D], it [IT] and sales [Sales]. `SEED_DESIGNATIONS` lists A.1's 32 names with their levels.

9. **Key bumps, no migration:** training v17→v18, groups v3→v4, requests v6→v7. The `POPULAR` tick weights in `requests/simulate.ts` move to the new Type ids (Excel Essentials, Professional Etiquettes, Negotiation Master Class, Presentation Skills, Effective Coaching for Result).

## Risks / Trade-offs

- [A synced name can drift if some code path writes `CourseType.name` alone] → Only `addType`, `renameType` and import write names. A self-check assert renames one placement of a shared course and checks all of them.
- [Renaming a shared course renames it in Functional and Common at once, which may surprise an admin] → The Course section lists "Also placed in" before the rename, and the change list shows each renamed path.
- [Testers lose saved sample data] → Expected, as with earlier reseeds. **Reset** restores the seed at any time.
- [Some functional titles are long, which strains row layouts] → Rows already truncate. No change needed.
- [Specs chain on unarchived changes (`ld-tna-levels-clusters` and the course-lister changes)] → Archive those first. The proposal records the order.

## Migration Plan

Bumping the keys drops the old data on first load and seeds the new catalogue. Rollback means restoring the previous build: the old keys were wiped, so its sample data reseeds too.
