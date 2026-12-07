## Why

Schedule is a separate Learn menu item that mostly repeats the dashboard: its "Coming up" panel and "Upcoming sessions" list show the same live sessions as "Your trainings". Only its month calendar adds something, and it fits on the dashboard.

## What Changes

- Remove **Schedule** from the Learn menu.
- The dashboard gets a two-column layout below "Learning at a glance": the main column (Up next, Your trainings, Learning timeline) on the left, and a **calendar** on the right, sticky while scrolling; on narrow screens it drops below Up next.
- The calendar has two small tabs: **Trainings** (default: days with live sessions; a day lists its sessions with time, place and Join) and **Courses** (days a course or its final test is due, overdue in red; a day lists them with Open).
- Today is highlighted; month arrows move back and forward; today's day is selected at first.
- The Schedule page's "Coming up" panel and "Upcoming sessions" list are dropped.
- `/learning-development/learn/schedule` redirects to the dashboard; the dashboard action that linked to it keeps working.

## Capabilities

### New Capabilities
- `ld-dashboard-calendar`: the learner's calendar on the dashboard.

### Modified Capabilities

## Impact

- New `learn/LearnCalendar.svelte` (calendar logic moved from `learn/schedule/+page.svelte`), dashboard layout in `learn/+page.svelte`, `menu.ts`, `learn/schedule/+page.ts` redirect, the session link in `progress/learner.ts`. No data changes.
