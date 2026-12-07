## Why

Instructor-led trainings are often recorded or streamed, but the platform has nowhere to keep the recording. Once a session ends it drops off the learner's dashboard, so employees who missed it or want to review it have no way to find it. Trainers and admins currently share recordings outside the system.

## What Changes

- **Recordings per training:** a training can hold several recording links, for example one per session or one per part. Each recording has a title and an http(s) link.
- **Who can submit:** the training's trainer and L&D admins can add a recording link once the session it belongs to has ended. In-person sessions can have recordings too, but a recording is optional for them. Online sessions keep their required meeting link as today.
- **Who can delete:** only L&D admins can remove a recording link. Trainers can add but not delete.
- **Who can watch:** enrolled employees, plus people an admin has invited to a specific recording.
- **Learner view:** a **Past trainings** section on the learner dashboard lists the employee's finished trainings with their recordings. A training's finished sessions drop off **Your trainings** (already the behaviour in `ld-training-delivery`) and appear here instead.
- **Admin invite:** an admin can invite a person who is not enrolled to watch one recording. Invited people see that recording in Past trainings.

## Capabilities

### New Capabilities
- `ld-training-recordings`: recording links on instructor-led trainings, who can add, delete and view them, and the learner's Past trainings view with recordings and admin invitations.

### Modified Capabilities
<!-- None. The main openspec/specs directory is empty; the sibling change ld-training-delivery is not yet archived, so its requirements are referenced, not modified. -->

## Impact

- **Data:** `training/types.ts` gets a recordings list on `IltTraining` (each with title, link, session reference, added by/at, and invited person ids). Storage key bump as needed for the new field.
- **Validation:** `training/validation.ts` checks recording links are http(s); recordings are not required.
- **Learner helpers:** `progress/learner.ts` gets a helper that lists finished live trainings with recordings the person can watch.
- **UI:**
  - Learner dashboard (`routes/learning-development/learn/+page.svelte`) gets the Past trainings section.
  - Training detail in Trainings (`teach` / `course-management` pages) gets the recordings list with add, delete and invite actions, gated by role.
- **Assumption:** "Enrolled employees" means the training's `participants`. "Invited" means a per-recording list added by an admin.
- **Assumption:** the trainer is the training's internal trainer (`trainer.source === 'internal'`). External trainers cannot submit.
