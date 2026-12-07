## Context

See proposal.md, under Why. The relevant parts of the app today:
- **Dev simulator:** `components/learning-development/LdDevSimulator.svelte` (fixed bottom-right, `z-50`) has the role and person selects and a Reset that calls every L&D store's `reset()` after a `confirm`.
- **Acting role:** `ldRole.use(role)` and `ldRole.setPerson(id)` (`role.svelte.ts`) set the role and person and persist them.
- **Layout:** `routes/learning-development/+layout.svelte` renders the L&D pages and mounts the simulator.
- **Store actions the guide will drive:** cycles (`submit`, `bulkApproveAndSend`, `hrDecideLine`, `keepAsNewCourse`, `hrApprove`, `updateCycle`, `closeCycle`, `addBatch`, `linkTraining`, `syncBatch`), training (`create`) and attendance (`mark`, which recomputes progress and the line outcomes).

There is no tour library and none will be added.

## Goals / Non-Goals

**Goals:**
- One small engine (state plus overlay) and one declarative step list, with `data-guide` markers on real elements.
- The guide never leaves the app in a changed state.

**Non-Goals:**
- A generic tour framework for other modules.
- Interactive steps where the user clicks the real UI. The guide's button does the action instead.

## Decisions

### 1. Files

- `data/learning-development/sample.ts`: `resetLdSample()`, the store resets that Reset does today, in the same order. The dev simulator calls it after its `confirm`; the guide calls it with no confirm.
- `data/learning-development/guide/steps.ts`: the acts and steps (pure data plus small functions of the context).
- `data/learning-development/guide/guide.svelte.ts`: `guide` (class with `$state`): `running`, `index`, `error`, `ctx`, and `saved: { role, personId, href }`; `start()`, `next()`, `back()`, `end()`; and `seen` in local storage (`ld-guide-seen-v1`).
- `components/learning-development/guide/GuideOverlay.svelte`: dim, spotlight, bubble and keys, mounted once in the L&D layout.

### 2. Step model

```ts
interface Step {
	act: 1..8;
	as: 'admin' | 'employee' | 'supervisor';   // who the guide acts as
	go?: (ctx) => string;                       // URL to open first (same app)
	target?: string;                            // [data-guide="…"]; none = centred
	title: string | ((ctx) => string);
	text: string | ((ctx) => string);
	action?: { label: (ctx) => string; run: (ctx) => string | void };  // string = error
}
```

- **Context:** `ctx` is built in `start()`: `cycle` (the published one), `employee` (the first in `EMPLOYEES` order with a Draft MDP in that cycle whose `supervisorId` is valid), `supervisor`, and `mdpId`. Actions fill in `courseKey`, `batchId` and `trainingId`.
- **Act cards:** `start()` flattens the steps and inserts an **act card** before each step whose `as` or person differs from the previous one. The card is centred, titled "Now you are <name>, <role>" with one sentence on what that role does here. This keeps the role switches out of the step list.
- **Role:** `as` maps to the simulator as follows: admin is `ldRole.use('admin')`; employee is `use('employee')` then `setPerson(employee)`; supervisor is `use('employee')` then `setPerson(supervisor)`.

### 3. Navigation and targets

- **Showing a step:** set the role if needed, `goto(go(ctx))` if needed, then look for the target with `requestAnimationFrame` polling for up to 2 s. If it's found, scroll it into view (`block: 'center'`); otherwise show the step centred. The step text never depends on the target being there.
- **Back:** shows the previous step the same way. Actions are not undone.

**Markers:** `data-guide` attributes on existing elements, with no visual change:
- `menu-tna`: Sidebar (generic `menu-<slug>` on the L&D links);
- `tna-sections`, `tna-cycle`, `tna-stages`, `tna-views`: TnaNav;
- `tna-attention`: a wrapper div around TnaAttention in the TNA page's grid cell;
- `tna-content`: the TNA page's view container;
- `cycle-dates`, `cycle-close`: CycleEditor;
- `mdp-lines`, `mdp-submit`, `mdp-status`: MdpView;
- `team-waiting`: Team page; `review-lines`: ReviewView;
- `hr-queue`: HrReview; `hr-approve`: HrReviewView;
- `calendar-budget`, `calendar-grid`: CalendarTab;
- `plan-courses`: PlanTab; `plan-batch`: CourseBatches;
- `attendance-grid`: Participants;
- `delivery-table`: DeliveryReport.

### 4. Overlay

- **Click blocking:** a fixed full-screen layer (`z-[70]`, above the simulator) catches clicks.
- **Spotlight:** an absolutely positioned rounded box at the target's rect plus 8 px padding, with `box-shadow: 0 0 0 9999px rgb(0 0 0 / 0.55)` for the dim and `ring-2 ring-primary` for the blue ring. It moves with a 200 ms transition, and a centred step shows the dim only.
- **Following the target:** a `requestAnimationFrame` loop reads the target's `getBoundingClientRect()` while the guide runs, so scroll, resize and layout shifts all follow without any observers.

  > ponytail: one rect read per frame; switch to ResizeObserver plus scroll listeners if it ever shows in profiling.

- **Bubble:**
  - `bg-white text-neutral-900` (white in both themes, as asked), `rounded-xl shadow-xl`, `w-[min(360px,calc(100vw-32px))]`;
  - it sits below the target if there's room, else above, else centred, clamped to the viewport with 16 px gutters, and docks at the bottom under 640 px;
  - header: an act chip (`bg-primary-soft text-primary`, e.g. "HR admin · act 4") and "step n of N";
  - then the title (bold), the text, any error (`text-status-absent`), and the footer: Skip on the left, Back and the blue primary button (`Button` default variant) on the right.
- **Accessibility:** the bubble has `role="dialog"` and `aria-modal`, a labelled title, and focus on the primary button with Tab trapped in the bubble. Esc, ← and → are handled on `window` while running.

### 5. Actions

Each `run` returns an error string to show, or nothing. `today` is `todayIso()`.

1. **Submit the MDP.** Fill what the employee would have: contact fields if empty (official email, mobile, qualification taken from the employee master or placeholder values), and lines up to each category's minimum from `choosable(...)` when short. Then `saveDraft`, then `submit(mdpId, employeeId, today)`.
2. **Supervisor:** `bulkApproveAndSend([mdpId], supervisorId, today)`.
3. **HR approve:**
   - `hrDecideLine(…, 'approve')` for each Supervisor Approved catalogue line;
   - `keepAsNewCourse` for Additional lines;
   - then `hrApprove(mdpId)`.
4. **Close:** `updateCycle(id, { closes: today })`, then `closeCycle(id, today)`.
5. **Batch:**
   - The course is the employee's first HR Approved catalogue line.
   - The audience is everyone (none ticked), capacity is the course's pool size so the employee is placed, and cost per head is the course's or 1,500.
   - Delivery is in person. Dates are the two days ending yesterday when they fall within Sep–Jun of the cycle, else 1–2 September of its first year.
   - `addBatch` returns the batch id.
6. **Training:**
   - Copy the first published live training as a template, with a new title (the batch title) and the catalogue place from the cycle's offering.
   - Its participants are the placed people, its audience is one bulk chip of them, and it has two sessions on the batch dates. `trainingStore.create({... status: 'published'})`.
   - Then `linkTraining(batchId, id)` and `syncBatch(id, participants, true)`. The lines are now Enrolled.
7. **Attendance:** `attendanceStore.mark(trainingId, i, emp, 'present')` for every session and participant. `touch` recomputes progress and `refreshDelivery`, so the lines become Completed.

### 6. The steps (about 30, including act cards)

```
act as          screen (go)                          target            action
1  admin        (none)                               -                 Welcome: what TNA is, the year
1  admin        /tna?view=level                      menu-tna          one home for TNA
1  admin        same                                 tna-sections      master data vs cycles
1  admin        same                                 tna-content       levels decide which courses
1  admin        /tna?view=cluster                    tna-content       clusters for functional courses
1  admin        /tna?view=lister                     tna-content       the catalogue a cycle offers
1  admin        /tna?cycle=c&view=setup              tna-cycle         the cycle; New cycle
1  admin        same                                 tna-stages        Setup > Collect > Plan > Deliver
1  admin        same                                 tna-attention     pre-check before publish
1  admin        same                                 cycle-dates       dates and rules; published now
2  employee     /learn/mdp                           mdp-status        the MDP, auto-filled profile
2  employee     same                                 mdp-lines         choose by category, rules
2  employee     same                                 mdp-submit        [Submit <name>'s MDP]
3  supervisor   /learn/team                          team-waiting      waiting for you, SLA
3  supervisor   /learn/team?case=<mdp>               review-lines      [Approve all and send to HR]
4  admin        /tna?cycle=c&view=review             hr-queue          HR review queue
4  admin        …&view=review&mdp=<mdp>              hr-approve        [Approve the MDP] (locked)
4  admin        /tna?cycle=c&view=setup              cycle-close       [Close the cycle]
5  admin        /tna?cycle=c&view=calendar           calendar-budget   budget: committed vs actual
5  admin        same                                 calendar-grid     the year, to place
5  admin        /tna?cycle=c&view=plan&course=k      plan-courses      [Add a batch] priority, waitlist
5  admin        same                                 plan-batch        [Create and publish the training]
6  employee     /learn/mdp                           mdp-lines         the line is Enrolled
7  admin        /participants?training=t             attendance-grid   [Mark everyone present]
7  admin        /tna?cycle=c&view=delivery           delivery-table    Completed, man-hours, cost
8  admin        (none)                               -                 what needs time; replay; Finish
```

### 7. Start, end and first visit

- **`start()`:** saves `{ role, personId, href: location.pathname + search }`, builds `ctx` and the flattened steps, sets `seen`, and shows step 0. If there's no published cycle or no employee with a Draft MDP, it runs `resetLdSample()` first, then builds the context.
- **`end()`:** clears `running`, runs `resetLdSample()`, restores the role and person with `use(role)` then `setPerson(personId)`, and calls `goto(href)`.
- **First visit:** the L&D layout's `onMount`, after the stores are ready, calls `guide.start()` when `seen` isn't set.
- **Play guide:** a simulator button calls `guide.start()` and closes the simulator panel.

## Risks / Trade-offs

- [A store action refuses on odd sample data (for example a draft that can't reach a category minimum)] → the error shows in the bubble and the step stays. Skip still ends it cleanly with a reset.
- [Targets inside collapsed or scrolled containers] → the step shows centred after 2 s, so the walk-through always continues.
- [Reset at the end throws away anything the user did by hand before starting] → this is stated on the first step ("the demo resets the sample data when it ends"). It's a demo-only tool.
