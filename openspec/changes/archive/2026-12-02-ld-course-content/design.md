## Context

- E-learning courses live in `trainingStore` (`ld-training-v3` in localStorage) as `ElearningCourse`. The course has `assessment` rules but no content.
- `routes/learning-development/create-plan-training/+layout.svelte` loads the store and the dev-sim role and hosts `LdDevSimulator`. Other L&D slugs fall back to the `[section]` placeholder.
- The Sidebar maps `ldMenu` to icons by position (`ldIcons`).
- The `ui` kit has `Modal`, `FileInput`, `Input`, `Textarea`, `Select`, `Checkbox` and `RadioGroup`. Offboarding settings tabs show the reorder pattern (up/down buttons) in `ApprovalsTab`.

There is no backend. localStorage cannot hold video (about a 5 MB quota). Requirements are in `specs/ld-course-content/spec.md`.

## Goals / Non-Goals

**Goals:**
- One builder page, using the existing desk look.
- Files that survive reloads, without adding a dependency.

**Non-Goals:**
- Learner playback and progress, server upload, and per-trainer course scoping.

## Decisions

1. **Data model.** Add `content: CourseContent` to `ElearningCourse`:
   ```
   CourseContent { modules: Module[]; finalBank: Question[] }
   Module   { id, title, description, thumbId?, lessons: Lesson[], quiz?: { passPct, questions: Question[] } }
   Lesson   { id, title, details, video: Video | null }
   Video    = { kind: 'file', fileId, name, size, seconds } | { kind: 'link', url }
   Question { id, type: 'single'|'multi'|'truefalse', text, options: { id, text }[], correct: string[], marks }
   ```
   File bytes are not in this record; it holds `fileId` and `thumbId` keys only. The storage key moves to `ld-training-v4`, and the seed gives one course a sample module that uses video links (no files).

2. **Media store.** `data/learning-development/media.ts` wraps native IndexedDB (database `ld-media`, store `files`): `putFile(blob) -> id`, `getUrl(id)` (an object URL, cached per id), and `deleteFile(id)`. It is about 40 lines and needs no library.
   *Alternative:* data URLs in localStorage. Rejected because of the quota.
   *Alternative:* object URLs only. Rejected because they are lost on reload.

3. **Store API.** `trainingStore.editContent(courseId, change: (c: CourseContent) => void, note: string)` mutates the content, appends a history entry `Content: <note>`, bumps `updatedAt`, and saves. Deleting a module or lesson also calls `deleteFile` for its files.

4. **Validation** (pure functions, in `content.ts`):
   - `questionErrors(q)` checks the text, the 2 to 6 options, the correct-answer count by type, and marks of at least 1.
   - `contentErrors(course)` applies the publish rule.

   `validatePublish` adds `contentErrors` for e-learning courses, under the key `content`, which maps to the Launch step. The training view's Publish button uses the same check. The self-check gets cases for both.

5. **Layout and role.** Move the loader, role gate and `LdDevSimulator` from `create-plan-training/+layout.svelte` up to `routes/learning-development/+layout.svelte`, so Course Management (and later sub-menus) share them. The employee message becomes generic ("Learning & Development tools are for L&D Admins and Trainers").

6. **Page structure** (`course-management/+page.svelte`):
   - **List:** `PageHero` with figures (courses, with content, ready to publish), then a grid of `TrainingCard`s with a small content line.
   - **Builder** (`?course=`): the joined grid. The left `AmberPanel` is a **readiness checklist** (module with a video lesson, final questions N of M); the right holds the module list.
   - **Modules:** each module row expands (one open at a time) to its description, thumbnail, lessons and quiz.
   - **Lessons:** a lesson opens in a `Modal` editor (title, details, video upload or link, player).
   - **Questions:** quizzes and the final bank open a `Modal` with `QuestionEditor` rows.

   This keeps the page itself short.

7. **Video details.**
   - Duration comes from a hidden `<video>`'s `loadedmetadata` event.
   - YouTube `watch?v=`, `youtu.be/` and `shorts/` links are turned into `youtube-nocookie.com/embed/<id>` in an `<iframe>`. Other links play in `<video src>`.
   - Uploads are checked by MIME type (`video/mp4`, `video/webm`) and capped at 500 MB. If saving to the database fails (quota), "Not enough browser storage for this file" is shown.

8. **Menu.** Add `{ slug: 'course-management', label: 'Course Management' }` second in `ldMenu`, and insert the `PlayCircle` icon into `ldIcons` at the same position.

## Risks / Trade-offs

- [IndexedDB is per browser and can be cleared] → Mock-stage limitation, the same as localStorage. `media.ts` is the seam for a real upload API.
- [Large files are slow to store] → 500 MB cap; a "Saving video…" state while it is written.
- [Storage key bump resets saved mock data] → Same as previous L&D changes; stated here.
- [The publish rule overlaps the in-flight `ld-training-roadmap` spec] → Note it at archive time.
