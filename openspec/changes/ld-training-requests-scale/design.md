## Context

See proposal.md for the motivation. The current state, from `ld-training-requests-tab`:

- `groupDemand(reqs, employees)` and `topicPeople(group, employees)` in `requests/needs.ts` look up each request's employee with `employeeById`, which is a linear `find`. At 15,000 requests and 5,000 employees that's about 75 million comparisons per run.
- `RequestsTab.svelte` runs `groupDemand`, then `topicPeople` per topic, filters on every keystroke, and draws every topic and every person of an expanded topic.
- The needs page runs `groupDemand` again for the tab badge.
- `groupStore.levelAssignment` / `clusterAssignment` are getters that recompute over all employees on every access.
- The needs page keeps `tab` in `$state` (read from `?tab=` once) and wraps the tab body in `{#key tab}`, so URL changes within the Requests tab don't remount it.
- The sample employee master has 46 people, so the browser can't show a topic of hundreds. Size is proven by a generated self-check (D7).

## Goals / Non-Goals

**Goals:**
- Linear work in the number of requests: grouping runs once per change to the requests, and is shared.
- At most 25 topic rows or 25 people rows drawn at a time.
- An overview of a large topic without scrolling: breakdowns that double as filters.

**Non-Goals:**
- Server-side paging, a virtual-scroll library, CSV export, saved filters, and batch planning.

## Decisions

### D1: One pass, one index
- New pure `demandIndex(reqs, employees): Topic[]` in `needs.ts`.
- It builds `byId = new Map(employees.map((e) => [e.id, e]))` once, then makes one pass over open requests by `normTopic`.
- Each `Topic` is `{ key, topic, people: TopicPerson[], requests, earliest }`, with people deduplicated as in `topicPeople` (earliest date wins), sorted by most people and then earliest date.
- `groupDemand` and `topicPeople` switch to the same `Map` lookup and keep their signatures, because `resolveNeed` and the self-check use them.

*Alternative:* call `topicPeople` per group, as now. It's rejected because it rebuilds a lookup per topic and needs a second pass.

### D2: Shared topics
`requestStore` gets `topics = $derived(demandIndex(this.requisitions, EMPLOYEES))`. The Requests tab and the needs page badge both read it. Nothing else recomputes the grouping.

### D3: The list
- In `RequestsTab.svelte`:
  - The search box updates a `term` about 150 ms after typing stops: `$effect` + `setTimeout`, no library.
  - Department and Asked by filters recount each topic's people (D5 helpers), then hide topics under the threshold.
  - `limit` starts at 25, "Show 25 more" adds 25, and it resets to 25 when the search or a filter changes.
  - The summary line totals the filtered topics: topics, distinct people (a `Set` across them), and requests.
- Each row:
  - The department bar is a flex row of segments sized by count, for the top 4 departments plus "other". Its `title` lists the counts.
  - **Open** is a link to `?tab=requests&topic=<encoded key>`, followed with `goto(..., { noScroll: true, keepFocus: true })`.
- The list's state lives in `RequestsTab`, which stays mounted, so it survives opening and closing a topic.

### D4: The topic view
- `RequestsTab` reads `topic` from `page.url.searchParams`. When it names an open topic, the tab renders `TopicView` instead of the list.
- If the topic isn't open any more, the list shows with a note.
- In-app Back calls `history.back()` when the view was opened from the list in this session. Otherwise it uses `goto('?tab=requests')`.
- `TopicView.svelte` holds a compact header (a back button, the topic name once, and the counts under it; the "Requests / topic" trail was dropped after the first browser check as too crowded), Plan a training (`ldRole.canPublish`, `need=group:<key>`, whole topic), the breakdowns, the filter strip, search, the department / level / cluster selects, sort, the people rows (reusing the existing person row markup and `Avatar`), and pages.

### D5: Pure helpers for filters, breakdowns and pages
All in `needs.ts`, with no store access:
- `PeopleFilter = { q, dept, level, cluster, month }`, and `filterPeople(people, f, who, except?)`. `who(id)` gives level and cluster; `except` skips one facet so a breakdown counts against the other filters only.
- `breakdown(people, keyOf)` returns `{ key, count }[]`, largest first. Months come out in date order.
- `sortPeople(people, by)` sorts by `'date' | 'name' | 'dept'`.
- `pageOf(list, page, size = 25)` and `pageNumbers(page, pages)` give a compact list such as `1 … 4 5 6 … 37`.

`TopicView` reads `groupStore.levelAssignment` and `clusterAssignment` **once** into `$derived` values and passes `who` built from their `byEmployee` maps. It never reads the getters per person.

### D6: Breakdown component
`needs/Breakdown.svelte` takes `title`, `items`, a label function, `selected` and `onpick`.
- It shows up to 6 bars, each a button with `aria-pressed`, a label, a count and a bar scaled to the largest.
- "+N more" shows the rest.
- It uses the site's chip and pill tokens (`bg-primary-soft text-primary` when selected).

### D7: Size check
A self-check generates 5,000 synthetic employees and 15,000 open requests over 300 topics, including case and spacing variants and repeat askers. It runs `demandIndex` and checks that:
- each topic's people are distinct;
- the sum of requests equals 15,000;
- each topic's people count equals a plain `Set` count;
- breakdown counts add up to the people count;
- `pageOf` never returns more than 25.

It's a correctness check, with no timing assertions.

## Risks / Trade-offs

- [Requests are kept in the browser's local storage; 15,000 requests is several MB, near the browser's limit] → This is a known limit of the demo store, marked in code with a `ponytail:` comment. Grouping and paging should move to the server when a backend exists.
- [The browser can't show a topic over 46 people with the sample master] → Size is proven by D7. The browser check covers behaviour (paging appears from 26 people via the dev simulator's extra weeks, and filters and breakdowns work) rather than volume.
- [Free-text topics still split near-duplicates] → Unchanged; catalogue picks come later.
- [Breakdown and filter counts recompute on each change] → Each is linear in the topic's people. A 1,000-person topic is cheap.
