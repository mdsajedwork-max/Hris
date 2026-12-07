## Context

`Lesson = { id, title, details, video }`; modules hold `lessons[]` and an optional module `quiz`. Progress keeps `done[lessonId]` and `quizzes[moduleId]`. Learner helpers (`lessonsOf`, `nextLesson`, `leftBeforeFinal`) and the progress store compute % from lessons. The builder (`content/ModuleList.svelte`, `LessonEditor.svelte`, `QuestionsModal.svelte`) is shared by Manage and Teach. Files live in the browser media store (`putFile` / `getUrl`). There is no drawer component; `Modal` exists.

## Goals / Non-Goals

**Goals:** extend the lesson in place with optional fields so saved data stays valid; reuse the quiz engine (`ModuleQuiz` scoring, `QuestionsModal`), media store and player bar; one gating rule used by player, outline, % and final test.

**Non-Goals:** rich-text editor (plain text with line breaks); attempt limits or timers on lesson quizzes/tests; changes to module quizzes, pre/final tests, live trainings; email notifications.

## Decisions

- **Optional fields on `Lesson`** instead of a new item type: `kind?: 'video'|'text'|'audio'|'quiz'|'assignment'` (missing = video), `body?`, `audio?: Video`, `quiz?: Check`, `assignment?: Brief`, `attachments?: Attachment[]`, `followUp?: { kind: 'quiz'|'test'|'assignment'; mustPass: boolean; quiz?: Check; assignment?: Brief }`, and `mustPass?` for Quiz/Assignment lessons. Old saves load unchanged, so no store version bump. Alternative (new `items[]` replacing `lessons`) rejected: migration and every reader changes at once.
- **Check results in progress**: `checks: Record<key, { best: number; passed: boolean; attempts: number; at: string }>` with key `lessonId` (Quiz lesson) or `lessonId:f` (follow-up). Kept beside `quizzes` (module quizzes) rather than merged.
- **One rule, `stepsOf(course)` + `satisfied(step, p, subs)`** in `progress/learner.ts`: steps = each lesson, plus its follow-up. `blockedAt(course, p, subs)` = first unsatisfied step; everything after is locked. % and `leftBeforeFinal` count steps; Must-pass assignments count only when graded passed (`satisfied` for unlocking vs `counted` for %).
- **Assignments store** `assignments/store.svelte.ts` (localStorage, same pattern as requests/progress): submissions `{ id, trainingId, lessonId, followUp, employeeId, text, files[], at, status: 'submitted'|'passed'|'failed'|'returned', marks?, feedback?, gradedBy?, gradedAt? }`. Grading recomputes progress via `progressStore`.
- **Resources drawer**: a small `learn/ResourcesDrawer.svelte` (fixed right panel with backdrop, Escape and focus return) rather than stretching `Modal`; downloads use `getUrl` + `download` attribute.
- **Builder**: `LessonEditor` gets a type `RadioGroup` and conditional fields; quiz/test questions reuse `QuestionsModal`; attachments via `FileInput` + link row; "After this lesson" section with Must pass toggle. `ModuleList` rows show type icon, attachment count, follow-up summary.
- **Grading page** `teach/submissions/+page.svelte` (Teach menu item "Submissions"), list + detail via `?case=`, scoped to courses whose trainer is the acting person; admins see all.

## Risks / Trade-offs

- [Learner can't continue when a Must-pass quiz is hard] → retries are unlimited and best score kept.
- [Must-pass assignment waits on the trainer for completion] → submitting unlocks Next; only % and the final test wait; Teach panel shows the queue count.
- [Browser storage size with attachments/submission files] → same 500 MB limits and "not enough storage" error as video uploads.
- [Unconfirmed assumptions: submit unlocks Next; task = assignment; Test = quiz engine] → recorded in the proposal; cheap to change before apply.

## Migration Plan

None needed: new fields are optional and absent fields mean today's behaviour. Seed a few sample lessons (one text, one audio link, one quiz follow-up Must pass, one assignment follow-up, attachments) so the demo shows each type.
