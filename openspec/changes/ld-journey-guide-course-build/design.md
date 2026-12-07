## Context

This builds on the journey guide from `ld-full-journey-guide`:
- the engine is `guide.svelte.ts`;
- the script is `steps.ts`;
- the real actions are in `actions.ts`.

Each step can act as a role, open a screen, highlight a `data-guide` element, run an action, or wait for a task with Show me.

Today, `publishCourse` copies a sample course and `learnLessons` passes every lesson in one go.

The stores already support everything the new acts need:
- `trainingStore.create` makes a training;
- `editContent(id, change, note)` edits its modules and lessons, and the editor's Content step reads the store live, so content added by the guide shows straight away;
- `setStatus(id, 'pending' | 'published')` moves it through review. Publishing resolves the audience into participants and records the invitation batch;
- `progressStore.markLesson` and `recordCheck` record lesson progress, and `assignmentStore.submit` hands in an assignment;
- `startTest`, `saveAnswers` and `submitTest` take the final test.

## Goals / Non-Goals

**Goals:**
- One coherent course: what the trainer builds is what the employee takes, the trainer grades, and the certificate names.
- Every lesson type a client asks about shown on its real screen.

**Non-Goals:**
- Audio lessons, pre-tests, module quizzes and follow-up quizzes. The act stays short; the existing sample courses still have them.
- Uploading real files. The document is a link attachment to the sample cheat sheet (`/ld-samples/excel-cheat-sheet.txt`).
- Any behaviour change to the screens, apart from the two small entry points listed under Decisions.

## Decisions

### The course shell is built from the editor's blank draft
`courseShell(x)` creates the course from the same blank draft the editor uses (`training/draft.ts`):
- an e-learning course titled "Pivot Tables in Practice";
- certificate issued after review;
- the demo trainer as trainer;
- an audience with one `employee` chip for the demo employee;
- points set to the cheapest gift's points + 50;
- status Draft, with empty content.

The act tours the editor's Course, Trainer and People steps, which already show saved values (`?edit=<id>&step=…`).

Alternative: filling the editor's form fields by script. Rejected, because the form keeps its own copy of the draft and that would be brittle.

### Content is filled by `editContent`
`fillContent(x)` adds one module ("Pivot tables") holding four lessons:
- a **video** lesson, using the existing sample link `/ld-samples/flower.mp4`;
- a **text** lesson, with a short body;
- a **quiz** lesson, with no questions yet (this is the user's task);
- an **assignment** lesson, with a brief and one link attachment.

It also adds a three-question final-test bank, and switches on the final test and its rules.

The quiz task's `prepare` leaves the quiz empty:
- `done`: the quiz lesson has at least one question;
- Show me: adds one single-choice question.

### Review uses the existing status moves
- **Submit for review:** `setStatus(id, 'pending')`. The trainer's Launch step shows Submit for review; the step highlights it, and the action does the move.
- **Publish and launch:** `setStatus(id, 'published')` as the admin. This resolves the single chip into one participant and records the invitation batch.

### Learner steps are one screen each
Each lesson step opens `?lesson=<id>`:
- **video and text:** the step is an action ("Mark as watched" / "Mark as read") that calls `markLesson`;
- **quiz:** a task. `done` is that the check was taken; Show me calls `recordCheck(…, 100)`;
- **assignment:** a task, reusing `submitAssignment`.

### Two small entry points, the only screen changes
- **Course player `?resources=1`:** opens the documents drawer on load, so the drawer step can highlight the document. Today the drawer opens only from a button.
- **Achievements `?course=<id>`:** preselects the leaderboard course. Today the pick is local state.

Both default to today's behaviour when the parameter is absent.

### The busiest leaderboard
`busiestBoard(x)` picks, among the demo employee's e-learning courses, the one with the most leaderboard rows. The step's `go` passes it as `?course=`.

### Replaced actions
- `publishCourse` (the sample copy) is replaced by `courseShell`, `fillContent`, `submitForReview` and `publishLaunch`.
- `learnLessons` is removed.
- The final test becomes a task: `done` is `courseCompleted`, Show me is `passFinal`.
- Fast-forward on an act jump already runs each skipped step's action, or Show me, in order, so jumping needs no new code.

### Markers to add
All are `data-guide` attributes only:
- People list, learner profile;
- editor People step chips;
- Content step module list and lesson editor;
- Final step bank;
- Launch step's submit and publish row;
- player lesson frame and documents drawer;
- Explore → Materials list.

## Risks / Trade-offs

- [Length: about 110 steps] → The act picker jumps to any act. Act titles say plainly what each part is.
- [The Content step's add or edit UI hides a lesson behind an expand toggle] → The step's `go` opens the lesson by address if the editor supports it. Otherwise the highlight falls on the module list and the text points to the lesson.
- [A one-learner course has no podium] → The leaderboard step shows the busiest course and the text says why.
- [The demo employee may not be the employee with the most enrollments] → `busiestBoard` only considers the demo employee's own courses. If none has three or more rows, it shows the best one available.

## Migration Plan

This is demo only. Bump the guide's seen key so the new journey plays once.
