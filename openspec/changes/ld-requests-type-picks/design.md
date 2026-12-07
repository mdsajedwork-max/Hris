## Context

See proposal.md for the motivation. The current state, after `ld-training-requests-tab` and `ld-training-requests-scale`:

- The tab reads `requestStore.topics = demandIndex(requisitions, EMPLOYEES)`, which groups free-text `Requisition`s by `normTopic`. `RequestsTab.svelte` lists topics and `TopicView.svelte` shows one topic's people.
- `needs.ts` already has generic helpers over `TopicPerson { e, expectedDate, objective }`: `filterPeople`, `breakdown`, `facetOf` (month from `expectedDate`), `sortPeople`, `pageOf` and `pageNumbers`, plus the size check in `selfcheck.ts`.
- `requestStore` saves `{ requisitions, items, week }` under `ld-requests-v6` and seeds them from `simulate.ts` with a deterministic `rng(hash(...))`.
- The catalogue lives in `trainingStore.categories`, which are live (`folders` is the lister's draft view). Who can see is `canSee(categories, place, who)`, and `who` comes from `whoOf(id, levelAssignment, clusterAssignment)`.
- The create page reads `?need=req|group|sugg:…` through `resolveNeed`, passes `{ title, objective, people }` to `TrainingForm`, and on save calls `requestStore.markPlanned(reqIds, id)`.

## Goals / Non-Goals

**Goals:**
- Ticks are the only input to the tab. The folder levels and the Type view reuse the scale helpers and components.
- Counts are correct at every level: a person counts once per folder even if they ticked several Types inside it.

**Non-Goals:**
- The employee tick screen, ticks on courses, and changes to the free-text requisition flow (it stays, unused by this tab).
- The requirement header "Plan a training from a topic" keeps its name, because MODIFIED must match the existing header. Its content is now about Types.

## Decisions

### D1: Tick data
```
interface TypePick { id; employeeId; typeId; at /* ISO date ticked */; status: 'open' | 'planned'; trainingId?; plannedAt? }
```
- Picks are saved in the same record: `Stored.picks?`. `ensure()` keeps saved requests and seeds `picks` when the field is missing, so there's no key bump.
- One tick per `(employeeId, typeId)`. The store will refuse duplicates once the employee screen writes ticks; that's not needed for the seed.

### D2: Sample ticks
`seedPicks(categories, employees, who, today)` in `simulate.ts`:
- Uses `rng(hash('picks'))`.
- Each employee ticks 1 to 4 active Types they are allowed to see (`canSee` with their `who`).
- A fixed weight per Type ID makes a few Types popular, for example Advanced Excel and First aid.
- `at` is spread over the last 90 days.

The store builds `who` from the pure `assignLevels` / `assign` over the seed levels and clusters, so seeding doesn't depend on `groupStore` being loaded.

### D3: One shared folder tree
Pure `pickTree(picks, categories, employees)` in `needs.ts`:
- **Open picks only.** Picks whose Type is missing from the live categories are dropped.
- **For each Type:** `{ id, name, active, path: { cat, sub }, people: TypePerson[], earliest }`. `TypePerson = { e, at }`, built through one `Map` employee index.
- **For each Subject and Category:** its children, plus a `people` set of distinct employee IDs over its Types, so roll-ups count a person once.

`requestStore.tree = $derived(pickTree(picks, trainingStore.categories, EMPLOYEES))`. The badge is the number of Types in the tree.

*Alternative:* keep `demandIndex` and treat a Type as a topic. It's rejected because roll-ups need person-level sets per folder, and a flat topic list can't express them.

### D4: Reusing the people helpers
The helpers move from `TopicPerson` to a minimal `{ e, at }` shape:
- `monthOf` reads `at`.
- `sortPeople('date')` sorts by `at`.

`TopicPerson`, `topicPeople`, `demandIndex` and `filterTopics` are deleted: nothing uses them any more, because `resolveNeed` for the free-text flow uses `groupDemand`. Their asserts go with them. The size check is rewritten for picks: 5,000 employees and 15,000 ticks over 300 Types in 60 Subjects and 12 Categories. It checks distinct people per Type, distinct people per Subject and Category through their roll-up sets, and that the totals match.

### D5: Levels and the address
- `RequestsTab` reads `folder` from `page.url.searchParams`, as `cat`, `cat/sub` or `cat/sub/type` IDs, and renders:
  - the top level: the Category rows;
  - a Category: its Subject rows;
  - a Subject: its Type rows;
  - a Type: `TypeView` (the renamed `TopicView`).
- Going down uses `goto` to push the deeper `folder` value, so the browser's Back moves up a level. The in-app back button uses `history.back()` when the previous level was reached from here, and otherwise goes up by ID with `replaceState`.
- A folder in the address that's no longer in the tree falls back to the nearest existing level above it, with a note.
- Filters (department, people threshold, search) live in `RequestsTab`, so they survive moving between levels.
- **Folder rows** reuse the list-row markup from the scale change: name, people pill, child count, the department bar over the folder's people, and `>`. They page at 25.
- **Search** (top level only, debounced) flattens the tree into Types matching on name, path or person, and shows each with its path.
- **Department filter** recounts people in each folder. **People threshold** applies to each Type's count, and folders with no remaining Type are hidden.

### D6: Type view
`TypeView.svelte` is `TopicView` with:
- a header of the back button, the path line ("Category / Subject"), the Type name once, and people count · earliest date ticked;
- breakdowns by department, level and **month ticked**;
- person rows that show the date ticked, with no reason line;
- Plan a training linking to `?need=type:<typeId>`.

Everything else (filter strip, selects, Sort by dropdown, pages) is unchanged.

### D7: Plan from a Type
- The create page handles `need=type:<typeId>` before `resolveNeed`. From `requestStore.tree` it builds:
  - `title`: the Type name;
  - `objective`: empty;
  - `people`: everyone with an open tick, labelled "Requested: <Type>";
  - `place`: `{ categoryId, subCategoryId, typeId }`;
  - `pickIds`: the open ticks.
- `TrainingForm` prefill accepts an optional `place` and sets the draft's category, sub-category and type.
- On save, `requestStore.markPicksPlanned(pickIds, savedId)` sets those ticks to `planned`, with `trainingId` and `plannedAt`.
- The existing `need=req|group|sugg` paths are unchanged.

## Risks / Trade-offs

- [Ticks and requests share the local-storage record, so 15,000 ticks plus requests is several MB] → This is the existing known limit, with a `ponytail:` note. A backend should own ticks and serve the tree in pages.
- [The browser shows at most 46 people per Type with the sample master] → Size is proven by the rewritten size check. The browser check covers behaviour.
- [A Type renamed or moved in the lister after ticks were made] → Ticks reference the Type ID, so they follow the Type to its new place. A deleted Type's ticks disappear from the tab, but they stay saved.
- [The sample ticks ignore the lister draft] → This is intended: requests are about the live catalogue.
