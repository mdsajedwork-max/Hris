## Why

The L&D mind map (`/learning-development-map`) shows every page and flow step, but to see a screen in a given state (a failed must-pass quiz, a returned assignment, a final test out of attempts) one has to walk the whole flow by hand. Each step on the map should open its screen already in that state, with mock data.

## What Changes

- Map shapes get a target: the page (and tab, step or lesson) they stand for, the role to act as, and optionally a **demo state**. The details card shows **Open this screen**.
- A demo state is a named scenario that seeds mock data for the acting person before the screen shows (progress records, check results, submissions, requests, redemptions), applied by the L&D layout from `?demo=<id>` after the dev reload reset.
- **Pass 1 (this change)**: links for every page and section shape; seeded states for the lesson player (Excel Essentials: lesson not done, follow-up locked/open, must-pass quiz failed/passed, assignment open/submitted/returned/passed, quiz-only failed with Next open, course completed), the final test (Customer Service Excellence: locked, available, failed with attempts left, out of attempts), Explore and Requests (join requested, rejected), Achievements (reward requested), Teach Submissions (one waiting to grade), Enrollment (a join request to decide), and the course editor (Content step, pending review, draft with missing fields).
- **Pass 2 (tracked here, later)**: MDP and TNA states (no cycle, not started, draft, submitted, returned, with HR, approved, rejected), final result pending verification, invitation sent, certificate waiting for release.

## Capabilities

### New Capabilities
- `ld-map-demo-states`: opening a mind-map step's screen in its state with mock data.

### Modified Capabilities

## Impact

- `data/learning-development/mindmap.ts` (targets on nodes), new `data/learning-development/demo.svelte.ts` (scenarios), the L&D `+layout.svelte` (apply `?demo=`), the map page (Open this screen), small store helpers to write a progress record and a submission directly (demo only).
