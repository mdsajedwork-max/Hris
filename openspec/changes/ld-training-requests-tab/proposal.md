## Why

Employees already send training requests (a free-text topic, why they want it, and a wanted-by date) from Learn > Requests. HR has no place to see that demand: the old demand view went away with `ld-training-needs-blank`. HR need to see which topics are asked for, how many people want each one and who they are, and then plan a training for them.

## What Changes

- A new **Requests** tab on Training Needs, after the Course & training lister.
- **Topics:** open requests (pending and acknowledged) grouped by topic, ignoring case and spacing ("advanced excel" and "Advanced Excel" are one topic). Each topic row shows:
  - the most common spelling as its name;
  - the number of distinct **people** who asked;
  - their departments;
  - the earliest wanted-by date.

  Most-wanted topics come first.
- **Expand a topic** to see each person: avatar (initials), name, employee ID, department, designation, wanted-by date, and their "why". Someone who asked twice is listed once, with the earliest date.
- **Search** by topic or person, and filter by **department**.
- **Plan a training** (admins only, i.e. HR / L&D) on a topic opens the existing create flow from that need:
  - the title and objective come from the requests, as today;
  - **new:** the people who asked are pre-picked in the People step as one "Requested: <topic>" pick, which HR can change.

  Saving the training marks those requests **planned**. The topic then leaves the tab, and employees see "Planned into <training>" in their requests, as today.
- Trainers can open the tab to see demand but don't get "Plan a training".
- **Out of scope:** picking catalogue types or courses on the employee side (a later change), acknowledging single requests from this tab, and a history of planned topics.

## Capabilities

### New Capabilities
- `ld-training-requests`: the Requests tab on Training Needs (topics, people, search and filter) and planning a training from a topic.

### Modified Capabilities

## Impact

- `src/lib/data/learning-development/requests/needs.ts`:
  - `groupDemand` stays the grouping rule.
  - A small pure helper lists each topic's distinct people.
  - `resolveNeed` also returns the requesters' employee IDs.
- `src/lib/data/learning-development/training/form.svelte.ts`: the need prefill also sets one bulk People pick of the requesters.
- `src/routes/learning-development/create-plan-training/create/+page.svelte`: passes the requesters through to the form.
- New `src/lib/components/learning-development/needs/RequestsTab.svelte`, reusing `enrolled/Avatar.svelte`.
- `src/routes/learning-development/needs/+page.svelte`: the fourth tab, with `?tab=requests` and its count.
- No storage, dependency or role changes.
