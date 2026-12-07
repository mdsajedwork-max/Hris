## Why

Employees can request any training, so in a company of 5,000+ people the Requests tab must handle many thousands of requests, and a single topic can have 500 to 1,000 people behind it. The tab from `ld-training-requests-tab` draws every topic and expands a topic inline into its full people list. At that size it's slow, and impossible to scroll through for an overview or to find one employee.

## What Changes

- **Topic list stays light:**
  - One line per topic: name, people count, a thin bar of the departments that asked, the earliest wanted-by date, and **Open**.
  - Topics show 25 at a time, with "Show 25 more".
  - A summary line above the list: "N topics · N people · N requests".
  - Search, the department filter, and a new **people** dropdown (any number, 5 or more, 20 or more) hide the long tail of one-off topics.
- **A topic opens as its own view inside the tab** (a back button and the topic name), replacing the inline expand:
  - The URL carries the topic (`?tab=requests&topic=…`), so it can be linked to and the browser's Back works.
  - Back to the list keeps the list's search, filters and how many topics were shown.
- **Overview at the top of a topic:** three bar breakdowns, by department, by level and by wanted-by month. Clicking a bar filters the people below; clicking it again clears that filter.
- **Finding a person:**
  - Search by name or ID.
  - Department, level and cluster filters, each removable from a filter strip.
  - Sort by wanted-by date, name or department.
  - 25 people per page with page numbers, and "Showing 26–50 of 912".
- **Plan a training** moves to the topic view header (admins only) and still covers the whole topic, as before. **BREAKING:** it's no longer on the list row.
- **Built for size:**
  - Employees are looked up through one index instead of a scan per request.
  - Topics are grouped once and shared by the tab and its badge.
  - Search waits briefly after typing.
  - A self-check runs the grouping on 5,000 employees and 15,000 requests and checks the counts.

**Defaults chosen (recorded as assumptions):**
- The topic opens as a drill-in view, not a side panel, because a 670px panel is too narrow for the breakdowns and the people table. The user wasn't asked to choose again.
- Planning covers the whole topic, with no batches (user's direction).
- Pages are 25 topics and 25 people.

**Out of scope:** CSV export, saved filters, server-side paging (the demo keeps requests in the browser's local storage; noted as a known limit), and catalogue picks on the employee side.

## Capabilities

### New Capabilities

### Modified Capabilities
- `ld-training-requests`: "Requests tab" (light rows, paging, summary, Open), "People behind a topic" (a topic view instead of inline expand) and "Find a topic" (Asked by filter). New requirements: the topic overview breakdowns, finding a person in a topic, and large request volumes.

## Impact

- `src/lib/data/learning-development/requests/needs.ts`:
  - `groupDemand` and `topicPeople` use an employee index instead of `employeeById` scans.
  - A new pure `demandIndex` builds topics with their people in one pass.
  - Small pure helpers handle the breakdowns, filtering, sorting and paging.
- `src/lib/data/learning-development/requests/store.svelte.ts`: one shared `$derived` set of topics, used by the tab and the badge.
- `src/lib/components/learning-development/needs/RequestsTab.svelte`: the light list with paging, plus the topic view.
- New `needs/TopicView.svelte` and a small `needs/Breakdown.svelte`.
- `src/routes/learning-development/needs/+page.svelte`: the badge reads the shared topics.
- No storage, dependency or role changes.
- **Ordering:** modifies requirements added by `ld-training-requests-tab`. Archive that change first.
