## Why

My Requests is a whole Learn menu item for a short history list. Each request is made, and its state shown, where it starts: Request to join on Explore, More time on the course page, another attempt on the test page. The page looks empty and adds a menu item for little.

## What Changes

- Remove **My Requests** from the Learn menu.
- Courses & Trainings gets a **Requests · N** link in its header, beside Notices and Help, opening the same request cards (what, course, reason, date, status, L&D's note) in a pop-up, newest first, waiting ones counted in the link. The note pointing to My MDP for trainings not offered stays.
- `/learning-development/learn/requests` redirects to Courses & Trainings with the pop-up open (`?show=requests`).

## Capabilities

### New Capabilities
- `ld-requests-popup`: where learners see their requests to L&D.

### Modified Capabilities

## Impact

- `learn/courses/+page.svelte` (header link, pop-up), `learn/requests/+page.svelte` → `+page.ts` redirect, `menu.ts`. Request logic (`requestStore`, `RequestCell`, status labels) is reused unchanged.
