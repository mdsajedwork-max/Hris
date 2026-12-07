## 1. Task model and state

- [x] 1.1 Add `task?: { done, prepare?, showMe }` to `GuideStep` in `guide/steps.ts`. Verify that `npm run check` passes.
- [x] 1.2 In `guide/actions.ts`:
  - split `submitMdp` into `fillMdp` (lines to each minimum plus contact details) and submit;
  - add `addSoftSkillsLine` and `addOneCourse` helpers;
  - split the close-date half out of `closeCycle`.

  Verify that the self-check still passes.
- [x] 1.3 In `guide.svelte.ts`:
  - run `prepare` once in `show()`;
  - add `showMe()` (spinner, run, check, next) and a `helped` set;
  - block `next()` on an unfinished task;
  - add `prefill.batch`;
  - add a `score` getter.

  Verify with self-check asserts: `next()` is refused until the task is done; Show me marks the task helped; the score counts only the user's own tasks.
  (Done: the guide class imports `$app/navigation` and can't load in the SSR self-check. The self-check instead runs every task's prepare, Show me and done check in order, checks the step data (9 tasks, 1 action) and checks the score line. `next()` and the score are guarded by `finished()` and `taskCount - helped.size`.)

## 2. Overlay

- [x] 2.1 On a task step in `GuideOverlay.svelte`:
  - the wrapper becomes pointer-events-none;
  - a capture-phase listener on the document blocks clicks outside the target and the bubble, pulses the spotlight and sets the hint;
  - the listener is removed on cleanup and when the guide ends.

  Verify that `npm run check` passes and the user can browser-check that clicks outside are blocked.
- [x] 2.2 Poll `done(x)` in the per-frame loop; on the first true, show the check and move on after 600 ms. Verify in the browser that adding a Soft Skills training moves the guide on.
- [x] 2.3 Task bubble:
  - a "Your turn" label;
  - a disabled "Waiting for you…" button until done;
  - a Show me link;
  - the hint line;
  - the right arrow ignored until done;
  - the focus trap only on tour steps.

  Verify that typing in a task's target works in the browser.
- [x] 2.4 Score line on the last step ("You did n of N tasks yourself") in both languages. Verify that it shows on the closing step.

## 3. Steps

- [x] 3.1 Turn the six action steps into tasks, keeping their `showMe`: submit, approve and send, HR approve, close, add batch, mark present. Keep "Create and publish the training" an action step. Verify that each task's `done` matches its spec item.
- [x] 3.2 Add the new task steps:
  - Clusters (`done`: the view is the cluster view);
  - add a Soft Skills training;
  - add a course.

  Write their texts in English and Bangla. Verify that `npm run check` passes.
- [x] 3.3 Rewrite the texts of the converted steps as instructions ("Your turn: …") in both languages, and add the UI strings to the guide's `UI` table. Verify that no step falls back to English in Bangla mode.
- [x] 3.4 PlanTab's add-batch form reads `guide.prefill.batch` while the guide runs (with a `ponytail:` comment). The batch task's `done` records `x.courseKey` and `x.batchId`. Verify in the browser that the form opens pre-filled and the next steps find the batch.

## 4. Check

- [x] 4.1 Run `npm run check` and the self-check; both must pass with 0 errors.
- [ ] 4.2 User browser check: play the guide end to end, doing every task by hand once and using Show me once, and confirm the score and the reset at the end.
