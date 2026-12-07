## Why

The TNA loop (master data, cycle, MDP, supervisor, HR, plan, deliver) now runs across three roles and many screens. Someone seeing the demo for the first time can't tell where to start or how one screen leads to the next. A guided walk-through that plays the whole loop end to end, switching roles as it goes and doing each step for real on the sample data, shows the system's story in a few minutes. It also needs to be replayable on demand during a demo.

## What Changes

- **New: a demo guide.** This is a step-by-step walk-through of the TNA loop, played over the real L&D screens:
  - the screen dims;
  - the element in focus stays in full colour with a blue ring;
  - a **white bubble with black text** explains what is happening and what to do;
  - a **blue button** moves on. On action steps, that button also does the action ("Submit Rahim's MDP", "Close the cycle", "Add the batch").
- **It acts as each role in turn,** switching the dev simulator's role and person, with a short card at each switch saying who you are now:
  1. HR admin: master data, cycle, publish;
  2. Employee: My MDP, submit;
  3. Supervisor: Team MDPs, approve, send to HR;
  4. HR admin: HR review, close the cycle;
  5. HR admin: calendar and budget, batch, training;
  6. Employee: Enrolled;
  7. HR admin: attendance, Completed, delivery report;
  8. Closing: what needs time to pass (no-shows, re-batch, feedback, the 30-day review).
- **Controls:**
  - the bubble shows the act and "step n of N", with Back, Skip and the blue button;
  - Esc closes it and the arrow keys move between steps;
  - focus stays in the bubble;
  - on narrow screens the bubble docks at the bottom.
- **It cleans up after itself.** When it ends (finished, skipped or closed), it resets all L&D sample data, the same as the dev simulator's Reset, and restores the role and person you were acting as before.
- **First visit:** the guide plays by itself the first time someone opens Learning & Development, and remembers that it was seen.
- **Replay:** a **Play guide** button in the L&D dev simulator plays it again at any time.

**Defaults and assumptions:**
- The employee is the first sample employee with a Draft MDP and a valid supervisor, and the supervisor is theirs. The names come from the sample data, not from fixed values.
- Things that need time to pass are explained in the closing act rather than acted out: no-show and re-batch, the 30-day effectiveness review, and session reminders.
- No new dependency. The spotlight and bubble are built in.

**Out of scope:**
- guides for other modules;
- an authoring UI for steps;
- analytics;
- translation.

## Capabilities

### New Capabilities
- `ld-demo-guide`: the guided walk-through, covering the spotlight and bubble, its controls, the step and act sequence with role switches and real actions, the reset and role restore at the end, the automatic first visit, and Play guide in the dev simulator.

### Modified Capabilities
<!-- none: the guide drives existing screens and stores without changing their requirements -->

## Impact

- **Data:** `learning-development/guide/` (new):
  - `steps.ts`: the acts and steps (target, title, text, route, role and person, action);
  - `guide.svelte.ts`: guide state (running, index, the saved role and person, seen flag, start, next, back, end with reset).
- **UI:**
  - `components/learning-development/guide/GuideOverlay.svelte`: dim, spotlight and bubble, mounted in the L&D layout;
  - `data-guide="…"` markers on the elements the steps point at: Sidebar menu items, TnaNav, TnaAttention, CycleEditor, MdpView, ReviewView, HrReview, CalendarTab, PlanTab and CourseBatches, the Participants grid, DeliveryReport;
  - `LdDevSimulator.svelte`: a Play guide button.
- **Data actions** reuse existing store methods: `cycleStore.submit`, `bulkApproveAndSend`, `hrDecideLine`, `hrApprove`, `updateCycle`, `closeCycle`, `addBatch`, `linkTraining`, `syncBatch`; `trainingStore.create`; `attendanceStore.mark`.
- No new dependencies.
