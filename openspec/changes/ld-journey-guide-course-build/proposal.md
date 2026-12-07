## Why

The journey guide (`ld-full-journey-guide`) skips the parts clients ask about most:
- what a learner actually sees while taking a course;
- how a trainer builds course content;
- how an admin makes a course for one person outside the MDP/TNA cycle.

Today the course is a copy of a sample and the lessons are passed automatically, so none of these screens are shown.

## What Changes

New and changed acts, all inside the one main journey:

- **People (new act, Admin):** the admin opens the demo employee's learner profile.
- **Course from blank (replaces copying a sample, Admin):** the admin goes through the editor's Course, Trainer and People steps. The People step picks one employee, which shows a one-person course offered outside MDP/TNA.
- **Build the content (new act, Trainer):** mostly pre-filled by the guide, with one hands-on task. The trainer builds:
  - a module with a video lesson, a text lesson and a quiz lesson (your turn: add a question);
  - an assignment with a document attached;
  - the final-test bank.

  Then the trainer submits the course for review.
- **Review and launch (new act, Admin):** the admin publishes the pending course and launches it, which sends the invitation.
- **The employee learns (now done screen by screen):**
  - watches the video lesson and reads the text lesson;
  - takes the quiz (your turn);
  - opens the lesson's documents drawer;
  - hands in the assignment (your turn);
  - opens a document in the Library.
- **Final test:** the guide opens the real test screen. You can answer, or press Show me to answer for you.
- **Leaderboard:** the step shows the busiest course's leaderboard, because the journey course has only one learner and so no podium.
- **Length:** the journey grows from 15 to 17 acts and from about 77 to about 110 steps. The act picker still jumps anywhere.
- **Kept the same:** acts 1 to 6 (Welcome to HR's approval) and the closing acts: grading, release, collect, and reward.

## Capabilities

### New Capabilities
- `ld-journey-course-build`: the course-build, one-person offering and learner-experience acts of the journey guide. This extends the `ld-journey-guide` capability from the unarchived `ld-full-journey-guide` change.

### Modified Capabilities
<!-- None in openspec/specs: the journey guide's spec is still in the unarchived ld-full-journey-guide change. -->

## Impact

- **Guide code** (`src/lib/data/learning-development/guide/`):
  - `steps.ts`: new acts, renumbered from 15 to 17.
  - `actions.ts`: a blank course shell with a single learner, trainer content building, submit and publish, and per-lesson learner actions. These replace `publishCourse`'s sample copy.
- **New `data-guide` markers:**
  - People page and learner profile.
  - Editor: People step (employee picker), Content step (add module / add lesson / lesson editor, attachments), Final step bank, Launch / Submit for review.
  - Course player: video, text, quiz, the Resources drawer button.
  - Learn → Courses Explore → Materials.
- **Unchanged screens:** no behaviour changes outside the guide. Markers only.
- **Selfcheck** (`src/lib/data/learning-development/training/selfcheck.ts`): the guide asserts are updated (task and action counts, act order, the new actions run in order).
