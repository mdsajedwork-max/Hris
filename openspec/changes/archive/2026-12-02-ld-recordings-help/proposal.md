## Why

Learners can now reach a past training's page and its recordings, but the sample data has only one recording, and its link does not lead anywhere real. There is also no guidance on where recordings live, who can see them, or what to do when a Zoom or Teams link asks for a sign-in. A separate help page answers that. It does not play the video in the app; Watch keeps opening the recording's own link in a new tab.

## What Changes

- **Sample recordings:**
  - Most held sessions of the sample live trainings get a recording, with dummy Zoom, Teams and YouTube links.
  - A few held sessions are left without one, so the "no recording yet" case still shows.
  - One recording is invite-only, to show admin invites.
- **New page:** a **How to watch recordings** page at `/learning-development/learn/recordings-help`. It is open to every role and not in the menu. It covers:
  - where recordings are;
  - who can see them;
  - how Zoom, Teams and YouTube links open, and what to do if one asks for a sign-in or does not play;
  - when recordings appear after a session;
  - who to contact if one is missing.
- **"How to watch?" links** next to recordings on:
  - the past training card (Courses & Trainings and the dashboard);
  - the training page's sessions.

## Capabilities

### New Capabilities
- `ld-recordings-help`: sample recordings for past sessions, and a separate help page explaining how learners find and watch them.

### Modified Capabilities
<!-- None archived. Builds on unarchived ld-training-recordings and ld-courses-and-trainings. -->

## Impact

- `src/lib/data/learning-development/training/seed.ts`: recordings on held sessions, and the training storage key bumped.
- New route `src/routes/learning-development/learn/recordings-help/+page.svelte`.
- `learn/PastTrainingCell.svelte` and `learn/courses/[id]/+page.svelte` get the help link.
- The page lives under `/learn`, so the existing panel gate allows every role.
