## Context

See proposal.md for the motivation.

- Requests are `Requisition`s in `requestStore` (`requests/store.svelte.ts`): employee, free-text `topic`, `objective`, `expectedDate`, and a `status` of pending, acknowledged or planned.
- `groupDemand(reqs, employees)` in `requests/needs.ts` already groups open requests by `normTopic`, names each group with the most used spelling, and sorts by size and then earliest date. It counts requests, not people.
- The create page reads `?need=group:<key>`, calls `resolveNeed` (title, objective, request IDs) and passes `{ title, objective }` to `TrainingForm`. On save it calls `requestStore.markPlanned(reqIds, savedId)`.
- The People step already supports a `bulk` chip (`{ kind: 'bulk', value, label, ids }`), used by paste and CSV upload.
- Roles are `admin`, `trainer` and `employee`. `ldRole.canPublish` is the admin check. Trainers may open Manage pages.

## Goals / Non-Goals

**Goals:**
- Reuse `groupDemand`, `resolveNeed`, `markPlanned` and the bulk chip. The new behaviour is the tab, distinct people, and pre-picking those people.

**Non-Goals:**
- Catalogue (type or course) picks on the employee side.
- Per-request acknowledge or reject from this tab.
- A list of planned topics.

## Decisions

### D1: Count and list distinct people
A new pure `topicPeople(group, employees)` in `needs.ts` returns one entry per employee: `{ e, expectedDate (earliest), objective (from that earliest request) }`, sorted by name. People not in the employee master are skipped. The tab shows `topicPeople(...).length` as the count. `groupDemand`'s sort (by request count) is re-sorted in the tab by people count, then the earliest date.

*Alternative:* change `groupDemand` to count people. It's rejected because `resolveNeed` and the self-check use `groupDemand` as is, and the request list per group is still needed for planning.

### D2: Filters work on people
- **Department filter:** keep only people in that department. A topic with none left is hidden.
- **Search:** a topic stays when its name matches (all its people shown) or when a person's name or ID matches (only matching people shown, and the topic opens).
- All of it is `$derived` in the tab; nothing is stored.
- **Plan a training** always plans the **whole topic** (`group:<key>`), even while filtered. The topic's requests are marked planned together, matching the existing `resolveNeed` contract.

### D3: Pre-pick the requesters
- `resolveNeed` returns `employeeIds`: the distinct requesters of the request IDs it already collects.
- `TrainingForm`'s `prefill` gains an optional `people?: { label: string; ids: string[] }`. When present on a new training, it sets `draft.audience.chips = [{ kind: 'bulk', value: 'need', label, ids }]`.
- The create page passes `people: { label: 'Requested: <title>', ids: need.employeeIds }` when there are any.
- Everything else (marking requests planned on save, the "From a training need" note) is unchanged.

### D4: Tab UI
`needs/RequestsTab.svelte`, matching the Levels and Clusters tabs:

```
[Search topics or people]                 Department [All v]
+-----------------------------------------------------------------+
| Advanced Excel      9 people   Finance, Sales   by 12 Nov   [Plan a training]  v |
|   (RU) Rahim Uddin   E1004   Finance   Executive   by 12 Nov    |
|        "Build the monthly reports faster..."                    |
+-----------------------------------------------------------------+
```

- Topics are rows in a `rounded-xl border` list.
- The people count is a `bg-primary-soft` pill. Departments are muted text.
- The whole row toggles open and closed (`aria-expanded`).
- People rows use `enrolled/Avatar.svelte` (size `sm`) and divided rows.
- "Plan a training" shows only when `ldRole.canPublish`. It links to `/learning-development/create-plan-training/create?need=group:<encoded key>`, and clicking it doesn't toggle the row.

The needs page adds `{ id: 'requests', label: 'Requests' }` to `TABS`. Its count is the number of open topics. The Needs attention panel and reset stay hidden on this tab, as on the lister.

## Risks / Trade-offs

- [Free-text topics that mean the same thing still split, e.g. "Excel" vs "Advanced Excel"] → This is accepted until the employee side picks catalogue types (planned).
- [Planning a filtered topic plans everyone in it] → The topic row always shows the full people count beside "Plan a training", and HR can adjust the people in the form.
- [A trainer follows a `?need=` link] → The create page is unchanged and already allows trainers to create. This change only hides the button for trainers.
