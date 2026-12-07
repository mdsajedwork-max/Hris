## Why

The Training Needs page (Manage panel) is an empty shell. Before any training needs can be collected, the admin has to sort employees the way the master sheet does: a **level** (who sees which common courses) and a **cluster** (which Functional courses). The sheet does this by hand, once a year. HR needs it to be **rule-based and permanent**, so new hires and transfers fall into place automatically and the groups can be changed at any time.

## What Changes

- **Training Needs page** gets the shared L&D desk layout:
  - **Hero figures:** employees, people with a level, people with a cluster, people not assigned.
  - **Amber "Needs attention" panel:** people without a level or cluster, and empty groups.
  - **Two tabs:** **Levels** and **Clusters**. More tabs come in later changes.
- **Levels tab:** an ordered list of levels, seeded **Upper, Mid, Low**, plus the **designation → level** table, as in the sheet's Designation Level tab. Employees take their designation's level. The admin can add, rename, reorder and delete levels, set each designation's level, and add designations nobody holds yet.
- **Clusters tab:** an ordered list of clusters, seeded with the sheet's **17 cluster departments**. Same rule builder, same actions.
- **Rule builder** (clusters):
  - Pick values for Department, Employment type, Designation (job type) and Category. **Within a field it's OR, between fields it's AND.**
  - Plus manual **Always include** and **Always exclude** people.
  - Shows a live member count and the member list as you edit.
  - A rule with no conditions and no included people matches nobody.
- **Assignment is live.** Every employee gets at most **one level** (through their designation) and **one cluster** (the first cluster in list order whose rule matches). A person who also matches a later group sees an "also matches …" hint. The list order is the priority. Nothing is tied to a year or a TNA cycle.
- **Not assigned:** people who match no level, or no cluster, are listed under "Not assigned" on each tab and flagged in the attention panel.
- Groups persist across reloads. **Reset to sample groups** restores the seeds.

### Decided in explore
- Levels and clusters stay **two separate dimensions**, as in the master sheet. Functional courses later use Cluster × Level.
- Overlaps are resolved by **list order (first match wins)**. Overlaps are allowed, not blocked.

### Non-goals
- Courses, TNA cycles, forms, nominations and results (later tabs).
- Rules on fields beyond the four listed, like location or grade. There are no nested AND/OR groups.
- Editing the employee master itself.

## Capabilities

### New Capabilities
- `ld-tna-levels-clusters`: dynamic, ordered, rule-based employee levels and clusters with first-match assignment, shown on the Training Needs page.

### Modified Capabilities
_None in `openspec/specs/`._ It replaces the empty placeholder from `ld-training-needs-blank`.

## Impact

- New `src/lib/data/learning-development/tna/`: pure group rules and seeds (`groups.ts`), plus the store (`groups.svelte.ts`, key `ld-tna-groups-v1`).
- `src/routes/learning-development/needs/+page.svelte` (rebuilt).
- New components under `src/lib/components/learning-development/needs/`.
- Reuses the employee master (`employees.ts`: departments, employment types, designations, categories) and the shared desk components (`PageHero`, `AmberPanel`, `AttentionItem`).
- `training/selfcheck.ts` gets asserts for the rules.
