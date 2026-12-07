## Context

The guide (`ld-demo-guide`, `ld-demo-guide-bangla-motion`) is driven by `STEPS` in `guide/steps.ts`:
- `go` opens a screen;
- `target` names a `data-guide` element;
- `action.run` changes the sample data.

`guide.svelte.ts` keeps the index, runs the action on Next (spinner, check, then on), and resets the sample data on end. `GuideOverlay.svelte` draws:
- a full-screen wrapper (`fixed inset-0 z-[70]`) that swallows every click;
- a spotlight that springs to the target with a 9999px box-shadow dim;
- the bubble.

The seven action steps are the work a user would do. Today they are one-button shortcuts.

## Goals / Non-Goals

**Goals:**
- The user does the real work on the real screens.
- The guide waits, checks the result and moves on.
- Nobody can get stuck or lost.

**Non-Goals:**
- Scoring wrong answers or quizzes.
- Branching paths.
- Making the training-creation form a task (long form; it stays an action).
- Saving progress between visits.

## Decisions

### A task is a step with `done`
`GuideStep` gains `task?: { done: (x) => boolean; prepare?: (x) => string | void; showMe: (x) => string | void }`. A task step has no `action` button.
- The overlay's per-frame loop already reads the target every frame. It also calls `done(x)`. When it first turns true, it sets `guide.done` (the existing check state) and calls `guide.next()` after 600 ms.
- **Why data, not DOM events:** a check on the stores ("the MDP has a Soft Skills line", "status is pending-supervisor") accepts any valid way of doing it, and a markup change can't break it. A click listener on one button would break when the UI changes, and would pass a click that then failed validation.
- The done checks read `cycleStore`, `attendanceStore` and `location`. They are cheap enough to run every frame, so no subscriptions are needed.

### Click-through only inside the target
On a task step the wrapper gets `pointer-events-none`.
- A `pointerdown`/`click` listener on `document`, in the capture phase, cancels events whose target is outside both the task element and the bubble. It does `preventDefault` and `stopPropagation`, pulses the spotlight with the existing `glow()`, and sets a hint in the bubble.
- **Why a listener and not cutting a hole in the overlay:** the TrainingPicker list and inline confirms render inside the target's subtree but can spill outside its box. A hole would clip them; `contains()` doesn't care about geometry. The app has no portalled modals in these flows, because inline confirms are the house rule.
- Keyboard focus may leave the bubble on task steps so that typing in the target works. The focus trap applies only to tour steps.

### Show me reuses the actions
`showMe` is the existing action function: `submitMdp`, `approveAndSend`, `hrApproveMdp`, `closeCycle`, `addBatch`, `markPresent`. For the two new employee tasks it is a small helper that adds one Soft Skills line or one course.
- Show me runs through the same spinner, check and next path as an action, and marks the task in `guide.helped`.
- Score = number of tasks minus `helped.size`. The score is shown on the last step.

### Preparation hooks
`prepare` runs once when a task step shows (in `show()`):
- **Submit:** split `submitMdp` into `fillMdp` and submit. `fillMdp` adds lines up to each minimum and fills the contact details, then `prepare` calls it. The user only ticks the box and presses Submit.
- **Close:** `prepare` sets the close date to today (the first half of `closeCycle`). The user presses Close cycle and confirms in place.
- **Batch:** `prepare` stores the guide's batch values (dates two days before today, trainer, venue) in `guide.prefill.batch`. PlanTab's add-batch form reads them when it opens while the guide runs. `done` finds the batch for the employee's course and records `x.courseKey` and `x.batchId` for the following steps.

### Targets
The tasks use existing markers where they fit:
- `tna-sections` (Clusters);
- `mdp-lines` (training and course);
- `mdp-submit`;
- `review-lines`;
- `hr-approve`;
- `cycle-close`;
- `plan-courses`;
- `attendance-grid`.

`mdp-lines` is the whole two-column plan. For the course task it is fine: the click area is the plan, and the done check is "one course added". No new markers are needed unless implementation finds a target too small; `plan-courses` must include the add-batch form.

### Texts
Each task's text starts with the instruction ("Your turn: pick any Soft Skills training from the list"), in English and Bangla, in the existing glossary style. UI strings ("Your turn", "Waiting for you…", "Show me", "Click inside the highlighted area", the score line) go in the guide's `UI` table in both languages.

## Risks / Trade-offs

- **The user makes the task impossible.** For example, they remove every line, or submit fails on a check the guide didn't prepare. The done check stays false, and Show me always works because it runs the full action. The bubble shows any error from Show me, as actions do today.
- **Back after a task:** going back does not undo, as now. A done task shows its check with Next enabled.
- **Capture listener leak:** the listener is added in the step effect and removed on cleanup and when the guide ends.
- **Batch prefill coupling:** PlanTab reads one guide field. `ponytail:` comment there; a general prefill API only if more forms need it.

## Migration Plan

Front-end only. Bump nothing in storage; the guide resets the sample data at the end as before.
