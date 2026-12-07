## Why

The Play guide explains each screen and its blue button does the work for the user. It is a tour, not training: people watch the TNA loop but never do it themselves. It should be a short hands-on training. The user carries out the real tasks (click, select, submit) while the guide shows where, checks what they did and moves on.

## What Changes

- New **task steps**. The bubble says "Your turn" and what to do. The page in the spotlight takes clicks; clicks elsewhere are blocked, the spotlight pulses and the bubble says to click inside the highlighted area.
- A task is **done when the data says so**, not when a particular element is clicked. Examples: the MDP has a Soft Skills training; the MDP is Pending Supervisor. Any valid choice counts. The guide shows a check and moves on by itself.
- **Show me** on every task does it for the user with the guide's existing action, so nobody gets stuck.
- Tasks replace the action steps and add a few new ones:
  - HR opens Clusters;
  - the employee adds a Soft Skills training and an e-learning course, then confirms and submits (the guide fills in the rest of the minimums and the contact details);
  - the supervisor approves and sends to HR;
  - HR approves the MDP, then closes the cycle;
  - HR adds a batch;
  - HR marks the employee present.

  Creating and publishing the training stays an automatic action step.
- The finish card shows how many tasks the user did themselves ("You did 8 of 9 tasks yourself").
- Tour steps, roles, language, motion and the reset at the end work as before.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `ld-demo-guide`:
  - new requirements for practice tasks and the practice score;
  - "Spotlight and bubble" lets the spotlight take clicks on a task step;
  - "Real actions" become tasks with Show me, except creating the training.

## Impact

- **Guide data:** `src/lib/data/learning-development/guide/steps.ts` (task steps, done checks, prepare hooks, texts in English and Bangla), `guide/actions.ts` (split filling the MDP from submitting it), `guide/guide.svelte.ts` (waiting for a task, Show me, the score).
- **Overlay:** `src/lib/components/learning-development/guide/GuideOverlay.svelte` (click-through spotlight, the blocked-click hint, the "Your turn" bubble, the score on the finish card).
- **Screens:** a few `data-guide` markers where a task's target is missing (for example the Clusters tab and the attendance buttons).
- No change to the TNA data rules; the sample data is still reset when the guide ends.
