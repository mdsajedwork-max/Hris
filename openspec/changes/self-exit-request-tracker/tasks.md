## 1. Data and state

- [x] 1.1 Create `data/exitRequest.svelte.ts` with types, stage constants (owners, SLA targets, SOP keys), mock request, and store methods `advance`, `returnForFix`, `resolveFix`, `addComment`, `markRead`, `withdraw` plus guarded draft persistence; verify `npm run check` passes
- [x] 1.2 Add a dev-only simulator control (guarded by `import.meta.env.DEV`) that advances a stage, issues a fix and adds a comment; verify it compiles and is excluded outside dev

## 2. Tracker components

- [x] 2.1 Extend `Stepper` with a `returned` state and build `StageTrack` for the six stages; verify `npm run check` passes
- [x] 2.2 Build `StageDetail` (owner, time in stage, target, status text) and `ClearanceGrid` (merged bordered cells with `StatusMark`)
- [x] 2.3 Build `AttentionPanel` (amber left panel with fixes and unread comments, empty state, Not sure yet footer) and `Timeline` (newest first, unread marker)
- [x] 2.4 Build `CommentThread` (read, reply) and a withdraw action with confirmation
- [x] 2.5 Build the tracker header card (headline, reference, countdown, contextual Update request action) and compose `Tracker` with the tucked `[320px_1fr]` layout

## 3. Routing and edit mode

- [x] 3.1 Make `self-exit-process/+page.svelte` render landing, tracker or read-only tracker from request state; verify the landing is unchanged when no request exists
- [x] 3.2 Make form submit create the request and `goto` the page; remove the standalone confirmation use
- [x] 3.3 Add form edit mode: only flagged steps editable, others disabled, pinned reviewer note, resubmit calls `resolveFix`; verify `npm run check` passes

## 4. Polish

- [x] 4.1 Confirm no pill chips are used, only theme tokens, reduced motion respected; verify `npm run check` shows 0 errors
- [ ] 4.2 Ask the user to review visually (light/dark, mobile) and to try the simulator flows; the assistant does not browser-test
