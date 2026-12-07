## Why

A training request is no longer free text. An employee asks for training by **ticking a Type** in the course & training catalogue (Category > Subject > Type), and that tick is the request. HR want the Requests tab to follow the same folder structure: open a category, then a subject, then a type, and see the employees who ticked it at the type level. The current tab groups free-text topics, which no longer matches how requests arrive.

## What Changes

- **New request data: a tick.** Each tick records one employee, one Type, when it was ticked, and whether it is open or planned (and into which training). There is one tick per person per Type, and nothing else to fill in.
- **Sample ticks** fill the tab until the employee tick screen exists (a later change). They're deterministic: each sample employee ticks a few Types they're allowed to see, weighted so some Types are clearly popular.
- **BREAKING: the Requests tab becomes a folder drill-down** using the live lister folders:
  - **Categories → Subjects → Types**, one level at a time. Each folder shows the people who ticked anything inside it (rolled up) and how many folders it holds. Only folders with open ticks appear.
  - A back button and one path line move up a level. The address carries the folder (`?tab=requests&folder=…`), so the browser's Back works too.
  - At the top level, a search finds a folder by name or a person by name or ID, and lists the matching Types with their path. The department filter and the people dropdown (any, 5 or more, 20 or more) apply at every level.
- **At a Type:** the employee view stays as built:
  - breakdowns by department, by level and **by month ticked**, which act as filters;
  - search, department / level / cluster filters, and Sort by;
  - 25 people per page;
  - person rows with avatar, name, ID, department, designation and **the date ticked**.
- **Plan a training at a Type** (admins):
  - opens the course form with **that Category, Subject and Type already chosen**;
  - pre-picks everyone who ticked it;
  - saving marks those ticks planned, so the Type leaves the tab.
- **Removed from the tab:** free-text topics, the "By topic" list and topic search. The free-text request form in Learn > Requests and its plan-from-need link are left as they are, but are no longer shown here.
- The badge counts Types with open ticks.

**Defaults chosen (recorded as assumptions):**
- Live folders are used, not an unpublished lister draft.
- A hidden Type still shows, tagged Hidden; ticks on a deleted Type are left out.
- Saved request data without ticks loads the sample ticks.
- The scale design from `ld-training-requests-scale` carries over: one employee index, one shared computation, pages of 25.

**Out of scope:** the employee tick screen, ticking specific courses or trainings, and changing or removing the free-text request flow.

## Capabilities

### New Capabilities

### Modified Capabilities
- `ld-training-requests`:
  - "Requests tab", "Plan a training" and "Large request volumes" now work on ticks and folders.
  - The topic requirements (people behind a topic, find a topic, topic overview, find a person in a topic) are replaced by type and folder ones: folder drill-down, find a type, the people in a type, the type overview, and finding a person in a type.

## Impact

- `src/lib/data/learning-development/requests/types.ts`: a new `TypePick` type.
- `requests/simulate.ts`: deterministic `seedPicks`.
- `requests/store.svelte.ts`: `picks` saved alongside requests and seeded when missing, a shared `$derived` folder tree, and `markPicksPlanned`.
- `requests/needs.ts`: pure `pickTree` (folders with rolled-up people) and type-level people. The existing filter, breakdown, sort and page helpers are reused, with the month taken from the tick date.
- `training/form.svelte.ts`: prefill can set the Category / Subject / Type.
- `create-plan-training/create/+page.svelte`: `?need=type:<typeId>`; on save it marks those ticks planned.
- `needs/RequestsTab.svelte`: the folder levels and folder search. `needs/TopicView.svelte` becomes the Type view (person rows show the date ticked).
- No new dependencies, and no storage key change.
- **Ordering:** rewrites requirements from `ld-training-requests-tab` and `ld-training-requests-scale`. Archive those two first.
