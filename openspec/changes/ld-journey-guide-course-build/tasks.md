## 1. Actions

- [x] 1.1 Add `courseShell` to `guide/actions.ts`. It creates a blank e-learning draft with one `employee` chip, the demo trainer, review certificates and enough points, and stores the id in `x.courseId`. Verify `npm run check` passes.
- [x] 1.2 Add `fillContent`. Through `editContent` it builds one module (video, text, empty quiz, assignment with a link attachment) and a three-question final bank. Also add the quiz-question task (`prepare` keeps the quiz empty; `done` when it has a question; Show me adds one). Verify `npm run check` passes.
- [x] 1.3 Add `submitForReview` (`setStatus` pending) and `publishLaunch` (`setStatus` published). Remove `publishCourse` and `learnLessons`. Verify by checking that publishing leaves exactly one participant, the demo employee.
- [x] 1.4 Add the learner actions: `watchVideo`, `readText`, `takeQuiz` with `quizTaken`, and `busiestBoard`. Verify `npm run check` passes.

## 2. Screen entry points and markers

- [x] 2.1 Make the course player open the documents drawer when `?resources=1` is set, and make Achievements preselect the leaderboard course from `?course=`. Without the parameter, both behave as today. Verify `npm run check` passes.
- [x] 2.2 Add the `data-guide` markers: People list, learner profile, editor People step, Content step module list and lesson editor, Final step bank, Launch submit/publish row, player lesson frame, documents drawer, Explore Materials. Verify with a script that every step target exists, either static or dynamic, in `src`.

## 3. Script

- [x] 3.1 Rewrite acts 7 to 17 in `steps.ts` and set `ACTS` to 17 entries. Keep acts 1 to 6. Every new text must be in English and Bangla. Verify `npm run check` passes.
- [x] 3.2 Update the guide asserts in `selfcheck.ts`:
  - task and action counts;
  - acts 1 to 17 in order;
  - every role visited;
  - the new actions run in order, ending with an issued certificate and an approved reward.

  Verify `npm run check` passes.

## 4. Confirm

- [ ] 4.1 Ask the user to play the journey from the dev simulator and check acts 7 to 14 (no self-testing in the browser, per standing preference). Fix what they report.
