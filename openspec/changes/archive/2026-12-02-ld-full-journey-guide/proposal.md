## Why

The L&D play guide only tells the TNA story and stops when a training is marked complete, so a client never sees the course itself, grading, certificates, points or the leaderboard. Several screens it visits have also changed since it was written. Clients also have no quick way to see the full scope of what has been built.

## What Changes

- **BREAKING (demo only):** Remove the current TNA-only walk-through (all eight acts and their steps) and replace it with one end-to-end journey. It starts with the admin setting up the year and ends with the employee collecting a certificate.
- The journey follows one demo employee across every role: Admin (HR / L&D), Employee, Supervisor and Trainer. It tours each screen on the way: Overview, TNA, MDP, Manage Courses, Enrollment, My Teaching, the course player, Submissions, Certificates, Achievements and Engagement.
- The guide still switches role automatically. Every switch shows a card that says plainly whose perspective you are now watching from, for example "Now watching as the Employee". The bubble also shows the current perspective as a label on every step.
- Acts can be jumped between, so a presenter can skip a part of the long journey.
- The demo data is prepared so the journey always works. That means one e-learning course with a lesson, a quiz, an assignment and a final test, its certificate set to review, and a reward in stock.
- New short **mind map tour** (about six steps) on the L&D mind map page. It opens with every node expanded, points out the Learn, Teach and Manage branches and the legend, and ends with Finish or Start the full journey.
- The mind map page can be opened with every node expanded from its address, and it gets guide markers. The Offboarding map keeps its current behaviour.
- Supersedes the in-progress change `refresh-ld-guide`, whose step fixes are folded into the new script.

## Capabilities

### New Capabilities
- `ld-journey-guide`: the end-to-end L&D demo journey: its acts, role perspectives, tasks, act jumping, prepared demo data and the reset at the end.
- `ld-map-tour`: the short guided tour of the L&D mind map, shown with every node expanded.

### Modified Capabilities
<!-- None: no main specs exist for the guide; earlier guide behaviour lives in unarchived ld-demo-guide changes, which this replaces. -->

## Impact

- `src/lib/data/learning-development/guide/` contains `steps.ts` (rewritten), `actions.ts` (new course, grading, certificate and reward actions), `guide.svelte.ts` (act jump, a second script for the map tour) and `i18n.ts`.
- `src/lib/components/learning-development/guide/GuideOverlay.svelte` gets a perspective label and an act picker.
- `src/lib/mindmap/MindMap.svelte` and `src/routes/learning-development-map/+page.svelte` get the expand-all option, guide markers and the tour overlay.
- `data-guide` markers are added on the screens the journey visits that do not have them yet.
- `src/lib/data/learning-development/training/selfcheck.ts` gets updated guide asserts.
- `src/lib/components/learning-development/LdDevSimulator.svelte` gets a "Map tour" entry next to Play guide.
