## 1. Data

- [x] 1.1 Add `CourseContent`, `Module`, `Lesson`, `Video` and `Question` types to `types.ts`, and `content` on `ElearningCourse` (empty by default in the seed, draft and `fromDraft`). Bump the storage key to `ld-training-v4`. Seed course `t-1` with one module of 2 link lessons, a 3-question quiz and 20 final questions. Verify with `npm run check`.
- [x] 1.2 Add `media.ts` (IndexedDB `putFile`, `getUrl`, `deleteFile`). Verify with `npm run check`.
- [x] 1.3 Add `content.ts`: `questionErrors`, `contentErrors`, `blankQuestion(type)`, `youtubeEmbed(url)`. Wire `contentErrors` into `validatePublish` under the key `content`, and map that key to the Launch step in the form. Extend the self-check (question rules, publish blocked without content and with a short bank, YouTube parsing). Verify the self-check prints `ok`.
- [x] 1.4 Add `trainingStore.editContent(id, change, note)`, with history and file clean-up on delete. Verify with `npm run check`.

## 2. Shell

- [x] 2.1 Move the loader, role gate and `LdDevSimulator` to `routes/learning-development/+layout.svelte`, and reduce `create-plan-training/+layout.svelte` to nothing (delete it). Verify Create / Plan Training still loads and gates by role.
- [x] 2.2 Add `course-management` to `ldMenu` with a `PlayCircle` icon in the Sidebar. Verify the menu shows the item and the route opens.

## 3. Builder

- [x] 3.1 Add `course-management/+page.svelte`: the list (hero figures, search, `TrainingCard` grid with a content line) and `?course=` builder framing (readiness `AmberPanel`, "Course not found"). Verify with `npm run check`.
- [x] 3.2 Add `content/ModuleList.svelte`: add, rename, describe, reorder and delete modules (confirm on delete), plus a thumbnail upload (image, 5 MB or less) through `media.ts`. Verify with `npm run check`.
- [x] 3.3 Add `content/LessonEditor.svelte` (a Modal): title, details, video upload (MP4/WebM, 500 MB or less, duration read) or link (YouTube embed or direct), and a preview player. Wire lesson add, reorder and delete into the module rows. Verify with `npm run check`.
- [x] 3.4 Add `content/QuestionEditor.svelte` and `content/QuestionsModal.svelte`: the 3 types, options 2 to 6, correct marking, marks, reorder and delete, with `questionErrors` shown on save. Use them for the module quiz (with pass mark) and the final bank ("N of M"). Verify with `npm run check`.

## 4. Publish rule

- [x] 4.1 The Launch step shows the content error with a link to `/learning-development/course-management?course=<id>`. The training view's Publish button is disabled with the same reason. Verify with `npm run check` and the self-check.

## 5. Wrap-up

- [x] 5.1 Run `npm run check` (0 errors) and the self-check (`ok`), then ask the user to test:
  - add a module with a thumbnail;
  - upload a video and reload;
  - add a YouTube link;
  - write quiz and final questions;
  - try publishing with and without content.
