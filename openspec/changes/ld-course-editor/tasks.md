## 1. Editor steps

- [x] 1.1 Add `content` and `final` step keys for an existing e-learning course in `form.svelte.ts` (not validated as draft fields; Launch keeps the content check); verify with `npm run check`
- [x] 1.2 In `create/+page.svelte`, render the Course Builder's module editor on Content and the final-question bank (with "N of M") on Final test; support `?step=content`; Save draft on a new course goes to `?edit=<id>&step=content`; verify with `npm run check`

## 2. Links and menu

- [x] 2.1 Point "Open in Course Builder" (TrainingView, CourseOutline, pending-review note) to the editor's Content step and rename them "Edit content"; remove Course Builder from `menu.ts` (Manage and Teach); verify with `npm run check`
- [x] 2.2 Replace `course-management/+page.svelte` with a `+page.ts` redirect (`?course=` → editor Content step, else Manage catalogue); update any other links to it; verify with `npm run check`

## 3. Verify

- [ ] 3.1 `npm run check` clean; ask the user to test editing content from a course, creating a new course through to Content, a live training's edit, and old Course Builder links
