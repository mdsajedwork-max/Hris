## Why

An e-learning course in NEOS HRIS is only a shell today: title, trainer, people, and assessment *rules* (question count, pass mark). There is no place for the trainer to build what learners actually take. That means modules, video lessons, quizzes, and the questions behind the final assessment (FDD-02 FR-4.1, FR-4.2). Without content, an e-learning course cannot be delivered.

## What Changes

- A new L&D sub-menu, **Course Management**, at `/learning-development/course-management`. It lists e-learning courses as the existing catalogue cards; opening one (`?course=<id>`) opens its **course builder**.
- **Modules**: add, rename, reorder (up/down), delete. Each has a name, a short description and an optional thumbnail image.
- **Lessons** inside a module: add, rename, reorder, delete. Each has a title, details (plain text) and one video. The video is either an **uploaded MP4/WebM file** or a **pasted video link** (YouTube or direct URL). The duration of an uploaded video is read automatically.
- **Module quiz** (optional, one per module) and **final assessment question bank** (one per course). The trainer writes questions of three types:
  - single choice;
  - multiple choice;
  - true/false.

  Each question has 2 to 6 options, the correct answer or answers marked, and marks.
- The final question bank is used for both the pre-assessment and the final assessment. Its size is checked against the course's assessment rule ("20 questions").
- **BREAKING (behavior)**: an e-learning course cannot be **published** until it has at least one module containing at least one lesson with a video. When an assessment is required, the final bank must also have at least as many questions as the rule asks for. This applies in the Launch step and on the training view.
- Uploaded videos and thumbnails are kept in the browser's own database (IndexedDB) so they survive reloads. Course structure stays in the existing local store.

### Assumptions (recommended defaults, accepted by proceeding)
- Upload and links are both allowed; question types are single, multiple and true/false (all auto-marked); the final assessment has its own bank; publishing requires content.

### Non-goals
- Real server upload or video streaming, learner playback and progress tracking, attachments other than video, rich-text editing, question import, random question pools, and limiting each trainer to "my courses" (all e-learning courses are listed for L&D Admin and Trainer).

## Capabilities

### New Capabilities
- `ld-course-content`: building an e-learning course's content (modules, lessons with video, module quizzes, and the final assessment question bank) and the content requirement for publishing.

### Modified Capabilities
_None in `openspec/specs/`._ The publish rule adds to `ld-training-roadmap` (an in-flight change) "Launch step"; if that change is archived first, this becomes a MODIFIED delta.

## Impact

- New route `src/routes/learning-development/course-management/` (overrides the `[section]` placeholder for this slug).
- `src/lib/data/learning-development/menu.ts` and the Sidebar icon list (new item).
- `src/lib/data/learning-development/training/` (types, validation publish rule, store content methods, storage key bump).
- New `src/lib/data/learning-development/media.ts` (IndexedDB blob store).
- New components under `src/lib/components/learning-development/content/`.
- No new dependencies.
