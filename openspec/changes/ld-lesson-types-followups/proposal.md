## Why

Every lesson today is a video, and the only check is one quiz at the end of a module. Trainers need lessons of different kinds (text, audio, a quiz or an assignment on its own), notes and documents attached to a lesson, and a quiz, test or assignment right after a lesson that learners must take before moving on.

## What Changes

- **Lesson types**: Video (as today), Text, Audio, Quiz, Assignment. Existing lessons read as Video.
- **Attachments** on any lesson (uploaded files or links). Learners open them from a **Resources** button that slides in a right drawer with view/download.
- **Follow-up** on a Video, Text or Audio lesson: Quiz, Test or Assignment, set by the trainer with **Must pass** or **Taking it is enough**.
- **Gating**: the follow-up button unlocks when the lesson is done; Next and every later lesson stay locked until the follow-up is taken (and passed when Must pass). A standalone Quiz/Assignment lesson follows the same rule.
- **Assignments**: the learner answers with a file, text or both; the submission unlocks Next; the trainer grades it (marks, feedback, pass / return for resubmission). A Must-pass assignment counts toward course completion only once graded as passed.
- **Trainer side** (Course Builder, shared by Manage and Teach): lesson type picker with an editor per type, attachments, the "After this lesson" follow-up with Must pass, and a new **Submissions** page in the Teach panel to grade assignments.
- Course progress counts lessons and their required follow-ups.
- Module quizzes and the pre/final tests stay as they are.

Assumptions (from exploration, not yet confirmed): a submitted assignment unlocks Next (it does not wait for grading); "task" means an assignment; a Test uses the quiz engine and differs only in its label.

## Capabilities

### New Capabilities
- `ld-lesson-content`: lesson types, attachments, follow-ups and gating for learners, and how trainers build them.
- `ld-assignments`: assignment submission by learners and grading by trainers.

### Modified Capabilities

## Impact

- Data: `Lesson` in `training/types.ts` gains optional `kind`, `body`, `audio`, `quiz`, `assignment`, `attachments`, `followUp` (optional fields, so saved courses stay valid; no store version bump). `Progress` gains per-lesson check results. New `assignments` store for submissions.
- Learner: course player body per type, action bar (follow-up, Resources), Resources drawer, outline (type icons, follow-up rows, locks), `nextLesson` / completion / % rules in `progress/learner.ts` and the progress store.
- Trainer: `content/LessonEditor.svelte` (type, fields, attachments, follow-up), `content/ModuleList.svelte` (type icons, follow-up summary), new `teach/submissions` page and menu item.
- No change to live trainings, module quizzes or pre/final tests.
