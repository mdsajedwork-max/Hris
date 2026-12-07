## 1. Engine

- [x] 1.1 Add `'trainer'` to the guide's `As`, Trainer to `AS_LABEL` and `CARD`, and reword every card title as "Now watching as the …" in English and Bangla; verify `npm run check` passes
- [x] 1.2 Show the step's perspective as a chip in the `GuideOverlay` bubble header; verify `npm run check` passes
- [x] 1.3 Make `Guide` take a script (steps, reset or not, start path) with `start('journey' | 'map')`, and bump the seen key; verify `npm run check` passes
- [x] 1.4 Add the act picker to the overlay, with fast-forward through the skipped acts' actions and Show me; verify a selfcheck assert that jumping to the certificates act leaves a pending certificate

## 2. Demo data and actions

- [x] 2.1 Extend `GuideCtx` and `demoContext` with the trainer, course and gift, and add `ensureJourneyData` (e-learning course with a lesson, quiz, assignment and final test, certificates on review, a gift in stock); verify with a selfcheck assert on fresh sample data
- [x] 2.2 Add the journey actions with `done` checks (publish and invite, lesson and quiz, submit assignment, grade pass, final test, release certificate, redeem gift, approve redemption); verify a selfcheck that runs them in order ends with an issued certificate and an approved redemption

## 3. Journey script

- [x] 3.1 Replace `STEPS` and `ACTS` in `steps.ts` with the 15 acts from the `ld-journey-guide` spec, each text in English and Bangla, and remove the former TNA-only steps and the live-training steps; verify `npm run check` passes
- [x] 3.2 Add the missing `data-guide` markers: Overview cards, course editor certificate setting, course player, Submissions, Certificates Pending, Achievements tabs, Engagement redemptions; verify a script finds every step target as a static or dynamic `data-guide` in `src`
- [x] 3.3 Rewrite the guide asserts in `selfcheck.ts` (bilingual texts, task count, every task has a target); verify `npm run check` and the selfcheck pass

## 4. Mind map tour

- [x] 4.1 Support `?expand=all` in `MindMap.svelte` and add the `map-learn`, `map-teach`, `map-manage` and `map-legend` markers; verify the Offboarding map opens unchanged and `npm run check` passes
- [x] 4.2 Write the six-step map tour script (English and Bangla), mount `GuideOverlay` on `/learning-development-map` with a "Take the map tour" button, and end on Finish or Start the full journey; verify `npm run check` passes
- [x] 4.3 Add "Map tour" next to "Play guide" in `LdDevSimulator.svelte`; verify `npm run check` passes

## 5. Confirm

- [x] 5.1 Walk the full journey and the map tour in the built-in browser (allowed by the user for this change): every target highlighted, the role chip correct, act jump to 13 working, and the reset on close; fix what fails
- [x] 5.2 Mark `refresh-ld-guide` as superseded by this change
