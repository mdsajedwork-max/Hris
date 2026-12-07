## Context

See proposal.md, under Why. Today:
- `routes/learning-development/needs/+page.svelte` uses PageHero, then a `-mt-12` grid with AmberPanel (people-group checks) and pill tabs that are mirrored into `?tab=` with `replaceState`.
- `routes/learning-development/tna-cycles/+page.svelte` uses the same shell. Its AmberPanel holds the pre-check, the content is a cycle list or a cycle, and a cycle has pill tabs under `?cycle=&view=`.

Every view is already its own component:
- master data: LevelsTab, ClustersTab, CourseListerTab;
- cycle views: CycleEditor, HrReview, MdpsTab, DashboardTab, DemandTab, DemandReport, CalendarTab, PlanTab, DeliveryReport.

The menu is `menu.ts`, and access goes through `canOpen` with `ADMIN_ONLY`.

## Goals / Non-Goals

**Goals:**
- One shell, one header, one navigation model.
- Every view keeps its component untouched, apart from the links and the cycle prop.

**Non-Goals:**
- Redesigning any view's contents.
- Changing data or rules.

## Decisions

### 1. Address model

There is one route, `/learning-development/tna`, with two parameters:
- `view`: a single name across the whole page;
- `cycle`: the cycle id, used for cycle views.

`section` and `stage` are derived from `view`, never stored. One source of truth keeps links short (`?cycle=c1&view=plan`) and avoids a stage and a view that disagree.

```
view       section   stage
level      master    -
cluster    master    -
lister     master    -
cycles     cycles    -        (All cycles list)
setup      cycles    1 Setup
review     cycles    2 Collect
mdps       cycles    2 Collect
dashboard  cycles    2 Collect
demand     cycles    2 Collect   (&show=report for the Report)
calendar   cycles    3 Plan
plan       cycles    3 Plan      (&course=&month= as today)
delivery   cycles    4 Deliver
```

This lives in a pure module, `tna/workspace.ts`, with:
- `VIEWS`;
- `stageOf(view)`;
- `stageOpen(stage, status)`;
- `landing(cycle)` and `defaultCycle(cycles)`;
- `legacyNeeds(params)` and `legacyCycles(params)`, which return the new search string.

The self-check covers it. The alternative, nested routes per stage, would spread one page over many files and lose the shared shell state.

### 2. Navigation layout (clean, three tiers at most)

```
PageHero  "Training Needs Analysis"  (stats follow the section)
+--------------------------------------------------------------+
| AmberPanel   |  [ Master data | Cycles ]        (segmented)   |
| (context)    |                                                |
|              |  Cycles:  [2026-2027 · Published v]  Opens ..  |
|              |           closes ..            [+ New cycle]   |
|              |                                                |
|              |  (1) Setup -- (2) Collect -- (3) Plan -- (4)   |
|              |   Deliver   (stepper; locked ones muted + lock)|
|              |                                                |
|              |  HR review 3 | MDPs | Dashboard | Demand  (pills)|
|              |  ---------------------------------------------- |
|              |  <view>                                        |
+--------------------------------------------------------------+
```

- **Tier 1, section:** a two-option segmented control, styled as a `bg-inset` track with the active option on `bg-surface`. It is one row and always visible.
- **Tier 2, context:**
  - Cycles: a select (dropdowns over chip rows) with "All cycles" first, then each cycle as "period · status". The dates sit as muted text beside it, and New cycle is a GlowCta on the right.
  - Master data: tier 2 is the view pills directly (Levels | Clusters | Course & training lister), with nothing else.
- **Tier 3, stages:** four numbered steps joined by a hairline.
  - The current stage is `bg-primary-soft text-primary`.
  - Done stages (before the cycle's current stage) get a check.
  - Locked stages are `text-text-muted` with a lock icon and a `title` explaining why.
  - They are links, so keyboard and middle-click work.
- **Tier 4, views:** the existing `pill()` row for the stage's views, shown only when the stage has more than one view. Setup and Deliver have one view each, so there's no pill row.

`components/learning-development/tna/TnaNav.svelte` renders tiers 1–4 from `{ view, cycle }`. `LockedStage.svelte` shows the explanation card: an icon, one sentence and "Go to Setup".

### 3. Attention panel

`TnaAttention.svelte` picks the panel content by section and stage, moving the existing AmberPanel content:
- **master:** the people-group checks from Training Needs.
- **setup:** the pre-check from TNA Cycles, for the selected cycle (`cycleStore.checkOf(cycle)`).
- **collect:** MDPs past the SLA (`pastSla`) and the undecided count from `demandReport`.
- **plan / deliver:** courses with `toPlace` from `courseSummary`, below-minimum batches, and No-show lines not re-batched.

Each item links to its view.

### 4. Demand merge

- **DemandTab** takes `cycle` as a prop and drops its own cycle select and its "no cycle" state; the page handles both.
- **Report:** for a Closed cycle a small `pill()` pair, "Folders | Report", sits at the top of Demand, and `&show=report` renders DemandReport.

### 5. Redirects

`needs/+page.ts` and `tna-cycles/+page.ts` call `redirect(307, '/learning-development/tna' + legacyX(url.searchParams))`, and their `+page.svelte` files are deleted.

In-app links move to `/learning-development/tna?…`. Affected:
- CategoriesTab, CourseBatches (lister);
- DashboardTab (`mdpsUrl`);
- CalendarTab and PlanTab (`base`);
- CycleEditor, DemandTab, the AmberPanel items;
- the create page (none).

### 6. Menu and access

- `menu.ts`: the `tna-cycles` and `needs` items are replaced by `{ slug: 'tna', label: 'Training Needs Analysis', icon: CalendarRange }`, reusing the icon TNA Cycles already imports.
- `ADMIN_ONLY`: becomes `['people', 'tna']`.
- `canOpen`: keeps `needs` and `tna-cycles` admin-only too, so a trainer hitting the redirect still gets the access message.

### 7. Header stats

- **Master:** people without a level or cluster, empty groups.
- **Cycles:** the cycle's status, then for Published the submitted/eligible count and the HR review queue, or for Closed the courses to place and the delivered percentage.

The figures come from the same functions the views use.

## Risks / Trade-offs

- [Old bookmarks with `?folder=` on Demand] → `legacyNeeds` carries `folder` and `cycle` through.
- [The page file grows] → the shell only switches components. Navigation and attention live in their own components, and the mapping lives in `workspace.ts`.
- [Requirements in other capabilities still say "tab of TNA Cycles"] → the workspace spec maps those tabs to stage views explicitly. The wording can be tidied when the changes are archived.

## Migration Plan

Ship the redirects together with the new page. Rolling back means restoring the two page files and the menu items; no data is involved.
