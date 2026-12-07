## 1. Data

- [x] 1.1 In `requests/needs.ts`, add `topicPeople(group, employees)` (design D1), and have `resolveNeed` also return `employeeIds` (distinct requesters). Verify with asserts in `training/selfcheck.ts`:
  - Someone who asked twice is listed once, with their earliest date.
  - Unknown employees are skipped.
  - `resolveNeed('group:excel', …)` returns the requesters' IDs.

  The self-check prints `ok`.
- [x] 1.2 In `training/form.svelte.ts`, accept `prefill.people` and set one bulk People pick on a new training (design D3). In `create/+page.svelte`, pass `people: { label: 'Requested: <title>', ids: need.employeeIds }`. Verify with a self-check assert: a form built with `prefill.people` has one bulk chip with those IDs. `npm run check` passes.

## 2. Requests tab

- [x] 2.1 Add `needs/RequestsTab.svelte` (design D2, D4):
  - Topic rows, sorted by people count and then earliest date, with the name, people pill, departments and earliest date.
  - Expandable people rows: avatar, name, ID, department, designation, date and reason.
  - Search and a department filter, with no-match and nothing-asked states.
  - "Plan a training" for admins only, linking to the create flow with `need=group:<key>`.

  Verify that `npm run check` passes.
- [x] 2.2 In `needs/+page.svelte`:
  - Add the Requests tab, with its open-topic count.
  - Support `?tab=requests`.
  - Hide the Needs attention panel and reset on this tab, as on the lister.

  Verify that `npm run check` passes.

## 3. Final check

- [ ] 3.1 Run the self-check (prints `ok`) and `npm run check` (0 errors, 0 warnings). Then ask the user to check these in the browser:
  - Topics, counts and expanded people show correctly.
  - Search and the department filter work.
  - Plan a training opens the form with the title and the requesters pre-picked, and saving removes the topic.
  - Trainers don't see Plan a training.
