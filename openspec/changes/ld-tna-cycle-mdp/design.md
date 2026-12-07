## Context

See proposal.md (Why). What the current code means for the approach:

- **Ticks.** Ticks (`TypePick`) come only from the sample seed (`seedPicks`); no employee screen makes one. Three things read them:
  - the Requests tab, through `pickTree` → `requestStore.tree`;
  - the Annual plan (`planRows`, `queue`, `slotPeople`);
  - the tick-sync layer (`syncSlotTicks`, `reopen`, `linkSlot`, `unlinkSlot`), also called from `approveEnrol`.
- **Requisitions** are orphaned. Learners can submit them from My Requests, but no admin screen lists them. The only admin path is `create-plan-training/create?need=req:|group:|sugg:`, and nothing links there any more. The only `?need=` link left is `slot:`, from `PlanPanel`.
- **Shared helpers.** Below `pickTree`, the Requests drill-down helpers (`typesIn`, `typeRows`, `uniquePeople`, `filterPeople`, `breakdown`, `sortPeople`, `pageOf`, `Breakdown.svelte`) work only on `Asker {e, at}`. They can take MDP lines unchanged.
- **Catalogue.** Category > Subject > Type, where a Type places one `Course` (P1). An employee can see a Type when every folder on its path is shown and allows them (`canSee`, `allows`, `whoOf`). `Course.competency` is the category of the course's **first** placement, so it can't give a placement's category. The store's private `competencyOf(subjectName)` can.
- **Draft getters.** `trainingStore.folders`, `courseList` and `courseOf` return the course-lister **draft** when one exists. Live data is `trainingStore.categories` and `trainingStore.courses`.
- **Levels and clusters** come from `groupStore`. The layout does not load it, so pages call `groupStore.ensure()` themselves.
- **Employees** have no business, location, email or mobile. `supervisorId` is set for everyone except the six heads E1041–E1046, and nothing in L&D reads it yet.
- **Page frames.** Learn pages use `DeskShell` (PageHero, amber panel, tabs, grid, `?case=` item view). Manage pages use `PageHero` with a `-mt-12` grid.
- **Dates.** "Today" is `todayIso()`; L&D has no simulated clock.
- **Storage.** Stores use `readJson` / `writeJson` with a versioned `KEY` and `OLD_KEYS` cleanup.
- **No git.** The repo has none, so deleted code is gone. The archived OpenSpec changes keep the record of removed features.

## Goals / Non-Goals

**Goals:**
- Cycles and MDPs as small pure modules plus one store, with every rule checkable in the self-check.
- Demand reuses the existing drill-down and Type view unchanged, through one input shape.
- Removing ticks, the plan and requisitions leaves no dead code paths and no stale copy.

**Non-Goals:**
- Supervisor actions, line statuses beyond Proposed, and sources beyond Self (P3).
- MDP admin list, exports and printing (P3/P4).
- Batches (P5).
- A simulated clock, a generic combobox component, or a generic side-panel component.
- Email and SMS notifications (doc §8): there is no mail channel.
- Business or location conditions in cluster rules.

## Decisions

### 1. Module layout (`src/lib/data/learning-development/tna/`)

| File | Holds |
|---|---|
| `types.ts` | `TnaCategory = Competency \| 'Additional'`; `CategoryRule {min, max}`; `Cycle`; `Offering`; `MdpLine`; `MdpSnapshot`; `Mdp` |
| `offerings.ts` | `offeringsOf(categories, courses, levelIds)` (the publish snapshot); `eligibleFor(offerings, who)`; `offeringFolders(cycle, lines)`; `history(...)` |
| `cycle.ts` | `defaultPeriod(today, cycles)` (July–June year of today + 1 month, then the next unused), `defaultDates(period, today)` (1–31 July of its first year, or today to today + 30 when that has passed), `defaultRules()`, `isOpen(cycle, today)`, `validSupervisor(employee, employees)`, `validateCycle(cycle, cycles)`, `precheck(...)` |
| `mdp.ts` | `validateMdp(mdp, ctx)` (V1–V7), `demandLines(cycle, mdps, employees)` |
| `cycles.svelte.ts` | the store (cycles and MDPs) |
| `seed.ts` | the sample cycle and MDPs |

- *Alternative:* one big file. Rejected: the pure parts need asserts, and the store must stay thin.
- *Alternative:* put cycles in `requestStore`. Rejected: requests are now the inbox only, and keys and reset belong to each area.

### 2. Data shapes
```ts
Cycle    { id; period; opens; closes;                 // ISO dates
           status: 'draft'|'published';               // 'closed' comes with P4
           rules: Record<TnaCategory, CategoryRule>;
           businesses: string[]; levels: string[];    // empty = everyone
           offerings: Offering[];                     // filled at publish
           publishedAt? }
Offering { id: `${cycleId}:${typeId}`; typeId; courseId; title;
           category: Competency;
           path: { categoryId; categoryName; subId; subName };
           levels: string[];                          // never empty
           clusters: string[];                        // [] = no limit
           defaultType: CourseSource }
MdpLine  { id; category: TnaCategory;
           offeringId?;                               // catalogue line
           title?; type?: CourseSource; justification?;  // Additional line
           source: 'Self'; status: 'Proposed' }        // P3 widens both
Mdp      { id; cycleId; employeeId;
           status: 'draft'|'pending-supervisor';
           lines: MdpLine[];
           contact: { email; mobile; qualification };   // editable while Draft
           manualSupervisorId?;
           snapshot?: MdpSnapshot;                    // set on submit
           submittedAt?; submittedBy?; updatedAt }
MdpSnapshot { designation; levelId; levelName; department;
              clusterId: string|null; clusterName; business; location;
              email; mobile; qualification;
              supervisorId; manualSupervisor: boolean }
```
- `source` and `status` unions are declared with only P2's values. P3 widens them.
- Offerings carry their path names, so Demand and MDPs never read the live catalogue for a published cycle.

### 3. Offering snapshot
`offeringsOf` walks the **live** tree: `trainingStore.categories` and `trainingStore.courses`, never the draft getters.
- **Skip:** any Type with an inactive folder on its path.
- **Category:** Soft Skills, IT Skills or Physio when the subject has that name, otherwise Functional. This uses the rule `addType` already uses, moved out of the store as an exported `categoryOfSubject` in `training/types.ts`.
- **Levels:** the intersection of the non-empty level limits along the path. With no limit, every level id at publish, so an unmapped employee (level null) never matches.
- **Clusters:** for Functional offerings, the intersection of the non-empty cluster limits, or `[]` when there is none. Common offerings always get `[]`: the doc offers Common Training by level only (§4.5 query), so cluster limits on Common folders are ignored and listed in the pre-check.
- **Empty intersection:** a Type whose level or cluster limits along the path intersect to nothing is skipped.
- **Eligibility:** `who.level ∈ o.levels && (o.category !== 'Functional' || (who.cluster !== null && (o.clusters.length === 0 || o.clusters.includes(who.cluster))))`, which is the doc's dropdown query (§4.5).
- **Deviation from the doc, recorded:** the doc filters inactive courses at query time. Here "shown in the catalogue" is frozen at publish, so hiding a Type mid-cycle doesn't withdraw it from open dropdowns. That keeps the published cycle stable, as the spec requires.
- **Dropdowns** are deduped by `courseId` and leave out any course already on the MDP. V5 compares `courseId` across all lines as the submit-time check.
- *Alternative:* one row per level (the doc's `unique(cycle, course, category, level, cluster)`). Rejected: one row per Type with a levels list holds the same rules, maps 1:1 to the catalogue, and keeps `typeId` for P5.

### 4. Pre-check
`precheck(cycle, employees, levelAsg, clusterAsg, designations, levels, catalogue)` returns lists for the panel:
- **Unmapped:** `designationRows(...).filter(level null && count > 0)`, scoped to the eligible businesses. People with no level are always included.
- **No supervisor:** `!validSupervisor(e, employees)`, meaning no `supervisorId`, the person themselves, or someone not in the master. V7 uses the same function.
- **No cluster:** `clusterAsg.unassigned`.
- **Catalogue:** an unpublished draft (`trainingStore.draft`).
- **Functional subjects with no cluster limit,** and cluster limits on Common folders (ignored).
- **Shortfalls:** for each eligible level (× cluster for Functional), categories whose eligible offering count is below the minimum. This uses `offeringsOf` on the live catalogue for a Draft cycle and the snapshot for a Published one.

It informs only, so publishing is not blocked by it. Publishing is refused only by invalid rules, another Published cycle, or zero offerings.

### 5. MDP rules
- **V1** `isOpen`: Published and `opens <= today <= closes`, as ISO string compare.
- **V2** is a store invariant: `startMdp` returns the existing MDP for `(cycleId, employeeId)`.
- **V3** compares counts per category with the rules. Additional counts its lines against its own rule. The minimum is capped at the number of courses the person can still choose in that category (eligible, not done, not already chosen elsewhere), so the Functional minimum is 0 for a person with no cluster and an exhausted category asks for nothing.
- **V4:** every `offeringId` exists in the cycle, is eligible for the person's current level and cluster, and its course isn't in `ctx.done` (completed in the last five years, from `history`).
- **V5:** unique `courseId` over catalogue lines.
- **V6:** `title.trim().length >= 5`, not in {"NO", "N/A", "NONE"} ignoring case, and a justification.
- **V7:** `validSupervisor` from the master, or else `manualSupervisorId` naming an existing employee other than the person.
- **Contact:** email matches a simple `x@y.z` pattern; mobile is 10–15 digits, allowing an optional leading +.

`validateMdp(mdp, ctx)` returns `Errors` keyed by place: `cycle`, `cat.<category>`, `line.<id>`, `supervisor`. This follows `training/validation.ts`, so the page shows errors inline, a count banner, and a jump to the first one. Saving a draft runs only V1, V2, V4 and V5. The unmapped-designation block applies to anyone in an eligible business whatever the level limit; the not-eligible message is for everyone else outside the cycle.

The doc's states (§5): Submit sets `pending-supervisor`, `submittedAt`, `submittedBy` and the snapshot. Edit or Withdraw sets `draft` again and keeps lines; the snapshot is refreshed on the next submit. P2 has no Returned state, because only a supervisor returns.

### 6. Demand reuses the drill-down
- `offeringFolders(cycle, lines)` builds a `Category[]`-shaped tree from the offerings' path names, plus a synthetic "Additional (not in catalogue)" category built from the demand lines:
  - its subjects are `additional-inhouse` and `additional-external`;
  - its types are `add-<inhouse|external>-<titleSlug(normTopic(title))>` (slash-free, because `?folder=` splits on `/`), grouped by `normTopic(title)` and named by the first title seen. `titleSlug` moves from `training/seed.ts` to a shared export.
- `demandLines` maps lines of non-draft MDPs to `{employeeId, typeId, at: submittedAt, e, note?}`.
  - `e` is the employee overlaid with the snapshot's department, designation, business and location, so every existing filter and breakdown uses the MDP's recorded values.
  - `note` carries an Additional line's justification.
- `pickTree(lines, folders)` is retyped to take these lines: it uses each line's own `e` and `note` (no live lookup, so the `employees` parameter goes) and drops its `status === 'open'` check. `Asker` gains `note?: string`, kept from the person's earliest line.
- `TypeView`'s `who` comes from a map `employeeId → {level, cluster}` built from snapshots, and level and cluster labels come from the snapshot names, not live `groupStore`.
- The facets gain `business` and `location` (`PeopleFilter`, `Facet`, `NO_FILTER`, `facetOf` reading `p.e.business` / `p.e.location`, and the facet list inside `filterPeople`), and the people row shows `note` when present.
- `RequestsTab.svelte` is renamed `DemandTab.svelte` and shows the Published cycle (no cycle select until P4 can close cycles). Its `urlFor` writes `tab=demand` and stops deleting `year` and `type`. The planned pills and the plan link go.
- The Training Needs page:
  - tabs become `level`, `cluster`, `lister`, `demand`; `?tab=plan` and `?tab=requests` fall back to the first tab;
  - `mirror()` drops `folder` when leaving Demand;
  - the badge counts Types with demand in the Published cycle;
  - the page ensures the cycle store.

### 7. What is deleted
- **Plan UI and helpers:** `needs/PlanTab.svelte`, `needs/PlanPanel.svelte`; in `needs.ts`, `defaultYear`, `spreadMonths`, `seatsFor`, `queue`, `slotPeople`, `slotState`, `slotWindow`, `PlanRow`, `planRows`, `planTotals`, `plannedCount`, `planYearFor`, `linkTarget`, `slotLinkable` and `trainingPeople`.
- **Request types:** `PlanSlot`, `DEFAULT_SEATS`, `TypePick` and `Requisition` from `requests/types.ts`.
- **`requestStore`:** `picks`, `slots`, `tree`, `seedTicks`, slot add/update/remove, `reopen`, `syncSlotTicks`, `linkSlot`, `unlinkSlot`, `requisitions`, `submitRequisition`, `acknowledge`, `markPlanned`, and the `syncSlotTicks` call inside `approveEnrol`.
- **`simulate.ts`:** `seedPicks` and `POPULAR` (ported to `tna/seed.ts`), plus the requisition generators (`TOPICS`, `VARIANTS`, `requisition()` and their parts of `seedRequests` / `weekRequests`).
- **`needs.ts`:** `groupDemand`, `DemandGroup`, `openByTopic`, `topicName`, `earliestOf`, `Suggestion`, `suggestedNeeds`, `oldPending` and `resolveNeed`.
- **Create page:** every `?need=` path, the `markPlanned` call, and the slot intro.

What stays:
- `TrainingForm`'s generic `prefill` option and its asserts, which P5 can use to start a batch.
- `normTopic`, which `tna/groups` uses.
- The inbox, `week`, and simulate-a-week (minus requisitions).

*Alternative:* hide the plan and keep its code dormant until P5. Rejected:
- P5's batch model (course × cycle, capacity, cost, waitlist) differs from slots (Type × month × seats);
- dormant code must still compile against changed types;
- the user's directive is to remove what conflicts with the doc.

### 8. Requests storage
- `requestStore` moves to `ld-requests-v8`, holding `{items, week}`, with `OLD_KEYS = ['ld-requests-v7']` cleared in `ensure()`.
- The load guard checks `Array.isArray(d.items)` only. Without that change, every load would reseed and wipe inbox decisions.
- Inbox items reseed once; that is acceptable for demo data.

### 9. Cycle store
`cycles.svelte.ts` follows `groupStore`:
- `$state` cycles and mdps, `ready`, `ensure()` (idempotent), a private `save()`, `reset()`, under `KEY = 'ld-tna-cycles-v1'`.
- Seeding needs the live catalogue and the levels: `ensure()` calls `if (!trainingStore.ready) trainingStore.load(); groupStore.ensure()`.
- Methods:
  - cycles: `createCycle`, `updateCycle`, `publish`, `deleteCycle`;
  - MDPs: `startMdp`, `saveDraft`, `submit`, `reopen` (Edit / Withdraw), `clearLines`.
- Getters: `published` (at most one) and `mdpOf(cycleId, employeeId)`.
- Methods that can be refused return an error string, or nothing on success, like the course lister.
- The layout ensures the store after `requestStore`. Both new pages and the Needs page also ensure it, plus `groupStore`, in `onMount`.

### 10. Pages
- **Menu:** `menu.ts` gains `{slug: 'learn/mdp', label: 'My MDP', panel: 'learn'}` after Dashboard and `{slug: 'tna-cycles', label: 'TNA Cycles', panel: 'manage'}` before Training Needs. `tna-cycles` is added to `ADMIN_ONLY`, because the Manage panel also lets trainers in.
- **TNA Cycles** (`routes/learning-development/tna-cycles/+page.svelte`):
  - PageHero, stats: Cycles, Open now, Unmapped designations, No supervisor.
  - `-mt-12` grid. Left: an AmberPanel "Before you publish", with AttentionItems linking to `needs?tab=level` and `?tab=cluster`.
  - Right: the cycle list as a rounded-xl divided list, with a "New cycle" GlowCta.
  - The editor opens at `?cycle=<id>` (real navigation, size-9 back button):
    - a one-line status strip ("2026-2027 · Published · closes 18-Nov-2026 · 30 days left");
    - sections with `StepCourse` spacing: Basics (`SettingRow`: period, opens, closes), Category rules (one `SettingRow` per category, two `NUMBER_FIELD` inputs), Eligibility (Checkbox divided rows with headcounts), Pre-check (`precheck` for this cycle: unmapped with headcount linking to `needs?tab=level`, no supervisor, no cluster linking to `?tab=cluster`, unpublished catalogue edits, Functional subjects with no cluster limit, Common cluster limits, shortfalls), Offerings (counts per category: a live preview while Draft, the snapshot once Published);
    - action bar: Save and Publish (confirmed in place, showing the pre-check counts); Delete draft set apart, with the `SettingsTab` inline confirm.
  - Components live in `components/learning-development/cycles/`.
- **My MDP** (`routes/learning-development/learn/mdp/+page.svelte`), on `DeskShell`:
  - **List:** stats (Cycle, Closes in, Status, Trainings); panel AttentionItems; grid of `RequestCell`s (period, count, status); headerAction GlowCta Start/Continue.
  - **Item** (`?case=<mdpId>`):
    - `summary` is an AmberPanel of per-category counters, in `TrainingSummary` style;
    - `caseView` holds a status banner, then the sections Your details (CellGrid `dl` with Level and Cluster tags), Supervisor (EmployeeCard, or a staff-ID field when none), Training history (divided list, first 5, then "Show all"), one section per category, Additional, then the action bar;
    - category sections show the chosen list with remove, then a small search field (`FIELD`) filtering a native select that adds and resets (the PlanPanel pattern). Chosen courses aren't listed; completed ones are disabled with "Completed on …";
    - Your details adds Input fields for official email, mobile and qualification;
    - the action bar has Save draft and Submit, with Clear all, Edit and Withdraw set apart behind an inline confirm.
  - Components live in `components/learning-development/mdp/`.

### 11. History panel
`history(mine, categories, courses, certs, today)` is pure.
- **Rows:** `me().mine` rows with `status === 'completed'` and `dateOnly(completedAt) >= today − 5 years`.
- **Course:** a training's course comes through `typeId → Type.courseId` on the live tree.
- **Competency:** `categoryOfSubject` of its subject.
- **Type:** instructor-led Public counts as External, In-house stays In-house, and e-learning takes `course.defaultType ?? 'In-house'`.
- **Download:** an issued certificate for the training, if any.
- **Output:** rows newest first, plus `Map<courseId, doneDate>` for "Completed on …".

### 12. Employee business and location
- A pure `withPlace` runs after `withSupervisors`, with `k = Number(id.slice(1))`:
  - heads and the Finance, HR, IT and L&D staff get Corporate at Head Office;
  - Sales and Factory staff get Foods or Beverages by `k % 2`;
  - their location is Plant A or Plant B (Factory) or North Region or South Region (Sales), by `floor(k / 2) % 2`.
- `BUSINESSES` and `LOCATIONS` are exported.
- IDs, the other fields and the self-check fingerprint stay the same.
- `peopleFor('employee')` lists ranked participants first, then everyone else.

### 13. Sample data
- `seedCycle(today)` creates a Published cycle for `defaultPeriod(today)`, open from `addCalendarDays(today, -7)` to `addCalendarDays(today, 30)`, with default rules and everyone eligible. Its offerings come from `offeringsOf` on the live catalogue.
- `seedMdps(cycle, employees, who, done, today)` uses `rng(hash('mdps'))` (from `progress/simulate.ts`), where `done(employeeId)` gives the courses completed in five years (from `history` over `myEnrollments`):
  - only employees with a level and a valid master supervisor (32 people) get a sample MDP: 18–24 submitted, 3–8 Draft, the rest not started; the six heads get none, so they can try the manual supervisor;
  - per category, a count drawn between min and max, chosen from eligible offerings by the ported `POPULAR` weights (keyed by `typeId`), deduped by course, never a done course;
  - contact details are filled deterministically (`<id lowercase>@mail.example`, `01700` plus the padded ID number, a qualification from a short list), so every submitted sample passes `validateMdp`;
  - at least 3 submitted MDPs also have an Additional line from a small fixed list;
  - submitted dates fall within the cycle's open days up to today.
- The dev simulator's reset calls `cycleStore.reset()`.
- **Dashboard reminder:** the Learn Dashboard adds one AttentionItem from the cycle store (`published`, `isOpen`, `mdpOf`) when the acting person's MDP isn't submitted.

### 14. Copy outside the area
- My Requests becomes one list: the inbox items, with no tabs and no Requisitions stat. It gains a line linking to My MDP.
- Recordings help (two sentences) points to the trainer or L&D instead of My Requests.
- FAQ `faq-4` in `engagement/seed.ts` points to My MDP > Additional. Saved FAQs (`ld-engagement-v3`) keep the old text until reset; that is accepted, so engagement data isn't wiped.

## Risks / Trade-offs

- **No git, so deleted plan code is gone** → The OpenSpec change `ld-annual-training-plan` keeps its specs and design. P5 builds a different model anyway.
- **The seeded cycle drifts closed** about 30 days after the data was saved → The dev reset reseeds it, and HR can extend the close date.
- **Category by subject name:** renaming a subject changes its category for future cycles → Published cycles are protected by the snapshot. The pre-check flags Functional subjects with no cluster limit.
- **Snapshot and live values differ** (e.g. after a transfer) → Demand uses only snapshots. Draft MDPs show live values, which are recorded on submit.
- **The requests key bump** reseeds inbox items once, and removing the requisition rng calls changes the sample inbox → The self-check asserts shape and determinism, not exact items.
- **localStorage size** → 46 employees and about 30 MDPs are small. The 5,000-employee and 25,000-line check runs on pure helpers only.
- **Svelte-check covers unrouted files** → Delete the plan files in the same task that removes their store methods.

## Migration Plan

- Storage: `ld-requests-v8` replaces v7, which is cleared on load; `ld-tna-cycles-v1` is new. Nothing is migrated: ticks, slots and requisitions are dropped, and sample cycles and MDPs load.
- Rollback: restore the previous build. The cleared v7 data reseeds there.
- OpenSpec:
  - archive the L&D backlog in creation order before this change (see proposal, Ordering);
  - `.openspec.yaml` sets `retire_capabilities: true`, because `ld-annual-training-plan` and `ld-training-needs` lose all requirements;
  - after archive, edit by hand the stale Purposes of `ld-training-requests` ("grouped by topic") and `ld-learner-requests` ("a new training topic"), since a delta can't change an existing Purpose.
