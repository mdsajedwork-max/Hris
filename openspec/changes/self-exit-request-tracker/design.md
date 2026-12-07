## Context

The resignation form (`resignationForm.svelte.ts`, `components/self-exit/*`) ends with a standalone `Confirmation`. The landing page (`self-exit-process/+page.svelte`) defines the visual language: elevated header card with `DotRipple`, section tucked under it (`-mt-12`), amber left panel with dots, merged bordered grids, circle-and-line `Stepper`, text-plus-mark `StatusMark`. The HR module owns the real 10-step SOP lifecycle; this tracker is a simplified employee view over it. All data is mock. See proposal.md for scope.

## Goals / Non-Goals

**Goals:** a state-driven tracker at the existing URL; clear stage, clearance, attention and activity views; a fix-and-edit loop that reuses the existing form; zero new dependencies.

**Non-Goals:** backend, real notifications, reviewer-side screens (a dev-only mock control is enough to simulate progress), wiring into `SeparationCase`, file attachments.

## Decisions

- **State-driven route:** the page reads `exitRequest.current`; no request -> landing, otherwise `<Tracker />`. Alternative of a separate `/track` route was rejected to keep one place to look.
- **Store `exitRequest.svelte.ts`:** holds one request `{ reference, submittedAt, lastDay, stage, stageStates, fixes, comments, events, withdrawn }` with draft persistence in `localStorage` (versioned key, guarded). Provides `advance()`, `returnForFix(stage, note, steps[])`, `resolveFix()`, `addComment()`, `markRead()`, `withdraw()` so the UI and a dev simulator share one API.
- **Stages are an ordered constant** (Application, Supervisor, HR, Department heads, HR final check, Accounts) with owner labels and SLA targets reused from `offboardingDates` working-day maths; departments come from the existing mock profile dues list.
- **Dev simulator:** a small control (shown only in dev via `import.meta.env.DEV`) to advance stage, issue a fix and add a comment, so the flows can be exercised without a backend.
- **Edit mode reuses the form:** `resignation.editMode = { steps: number[], notes: Record<number,string> }`. Steps outside `steps` render inputs `disabled`; the pinned note shows at the top of flagged steps. Submit in edit mode calls `exitRequest.resolveFix()` instead of creating a request.
- **Layout mirrors the landing page:** header card (headline, ref, countdown, contextual action) + tucked grid `[320px_1fr]`; left `AttentionPanel` in the amber style; right `StageTrack` (reuse `Stepper` with a returned state added), `StageDetail`, `ClearanceGrid`, `Timeline`, `CommentThread`.
- **Status language:** hollow / half / check marks via `StatusMark`; "returned" uses a thin amber left rule plus text. No pill chips.
- **Replace `Confirmation`:** after submit, `goto` to the page, which now renders the tracker.

## Risks / Trade-offs

- [Simplified six stages hide internal SOP steps] -> Stage definitions carry the SOP step keys they cover, like `exitProcessContent`.
- [Edit mode could leak into normal flow] -> `editMode` is null by default; disabled state and notes are derived only from it.
- [Mock state diverges from a future backend] -> All mutations go through store methods; UI never edits arrays directly.
- [Dev simulator shipping to production] -> Guarded by `import.meta.env.DEV`.
