## Context

The current guide engine (`guide/guide.svelte.ts` and `GuideOverlay.svelte`) already does what the journey needs:
- switches role per step
- shows role-switch cards (`withCards`)
- runs real actions, and task steps with Show me
- shows English and Bangla
- resets the sample data on exit

What changes is mainly the script (`steps.ts`) and the actions (`actions.ts`). `selfcheck.ts` asserts the current script's shape (nine tasks, one action step, every text bilingual) and has to follow it.

The mind map (`$lib/mindmap/MindMap.svelte`) is shared with Offboarding. It keeps its expanded and collapsed state inside the component, with no way to set it from the address. The map route (`/learning-development-map`) has no app frame, so the guide overlay that the L&D layout mounts is absent there.

## Goals / Non-Goals

**Goals:**
- Reuse the engine. Replace the script and add new actions.
- Each act is reachable on its own (act jump) on the same sample data.
- The map tour is a second, small script on the same engine.

**Non-Goals:**
- The live-training (ILT) attendance path, no-show handling, ratings and the 30-day review. These are left out, so the journey stays one path to a certificate.
- Any change to the screens' behaviour apart from adding `data-guide` markers and the map's expand option.
- Autoplay changes. The guide still plays by itself on a first visit, as today.

## Decisions

- **Script as data, keyed by act.** `STEPS` keeps its `GuideStep` shape. `as` gains `'trainer'`. `AS_LABEL` and `CARD` gain Trainer, and the card titles become "Now watching as the …". Alternative: a new engine. Rejected, because the current one already covers roles, tasks and reset.
- **Perspective label.** The overlay reads `AS_LABEL[step.as]` and shows it as a chip in the bubble header. It is derived from the step, not stored.
- **Supervisor = employee role, as another person.** This matches today's guide and `ldRole`, which has no supervisor role.
- **Act jump by fast-forward.** Jumping to act N runs, in order, the `run` of every action step and the `showMe` of every task step it skips (each idempotent, checked by its `done`). Then the guide shows act N's first step. Alternative: a saved data snapshot per act. Rejected, because it would be brittle against sample-data changes.
- **Prepared data in `demoContext`.** It extends `GuideCtx` with `courseId`, `trainerId` and `giftId`. If the e-learning demo course is missing, an `ensureJourneyData` action creates it through the training store, with the review certificate and a stocked gift. It runs once at start, before act 1.
- **New actions.** Each one is a `run`/`showMe` with a `done` check:
  - publish the course and invite the employee
  - complete a lesson and pass the quiz
  - submit the assignment
  - grade it as pass
  - pass the final test
  - release the certificate
  - redeem a gift
  - approve the redemption

  They call the existing stores (`trainingStore`, `progressStore`, `certificateStore.release`, `engagementStore.requestRedeem` and its approve). Completing the course sets off `certificateStore.ensure` through `progressStore.onComplete`, which puts the certificate in Pending.
- **Map tour as a second script.** The `Guide` class takes a script (`steps`, a reset or no reset, a start path). `guide.start()` plays the journey and `guide.start('map')` plays the map tour. The map tour has no role, no tasks and no reset. The map route mounts `GuideOverlay` itself.
- **Expanded map.** `MindMap.svelte` reads `?expand=all` at mount: an empty `closed` set, then `fit`. Branch roots and the legend get `data-guide` markers (`map-learn`, `map-teach`, `map-manage`, `map-legend`), set from the panel name, so the Offboarding map simply has unused markers.
- **Markers.** Screens the journey visits get `data-guide` attributes where none exist: Overview cards, the course editor's certificate setting, the course player, Submissions, the Certificates Pending table, the Achievements tabs and Engagement redemptions.

## Risks / Trade-offs

- [Long guide, about 80 steps, loses the audience] → Act jump plus clear act titles. The map tour serves as the short version.
- [Fast-forward actions drift from the UI] → Each action uses the same store call as the screen's button, and the selfcheck runs all of them in order on the sample data.
- [A marker sits inside a closed tab or modal] → The step's `go` opens the tab by its address. A browser walk-through of every act is part of the tasks, which the user allowed for this change.
- [Removing the old script breaks selfcheck asserts] → Rewrite those asserts in the same task as the script.

## Migration Plan

This is demo only, with nothing to migrate. Bump the `ld-guide-seen` key, so the new guide plays once for users who saw the old one. Close `refresh-ld-guide` as superseded.
