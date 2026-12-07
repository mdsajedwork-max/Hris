## 1. Shared hero

- [x] 1.1 `PageHero`:
  - add `eyebrow`, `meta` and `belowSub`;
  - apply the new order, sizes and padding (design D1);
  - render the first 4 figures as headline figures and the rest as the secondary line.

  Verify with `npm run check`.
- [x] 1.2 `StatTile`: value `text-3xl`; markup label (`dt`) before value (`dd`), with the visual order kept (design D2). Verify with `npm run check`.
- [x] 1.3 `DeskShell`: pass `eyebrow`, `meta` and `heroBelowSub` through (design D3). Context lines are literal per page (design D4). Verify with `npm run check`.

## 2. Learning & Development pages

- [x] 2.1 Learn pages (Dashboard, Courses & Trainings, Exams, Schedule, Achievements, Library, My Requests, recordings help):
  - eyebrow;
  - one-line subtitles;
  - figures in order with "Need you" first;
  - the dashboard quote in `heroBelowSub`.

  Verify with `npm run check`.
- [x] 2.2 Course player and test page: trail eyebrows, the meta line (category · code · trainer · due or status), and number-only figures (design D5). Verify with `npm run check`.
- [x] 2.3 Teach pages (My Teaching, Teaching Analytics) and Manage pages (Overview, Trainings, Course Builder, Invitations, Certificates, Library, Training Needs, Participants, Responses, Engagement): eyebrow, one-line subtitles with system and sample-data notes removed, figures ordered. Verify with `npm run check`.

## 3. Off boarding pages

- [x] 3.1 Team Exits, Exit Desk, Department Desk, Approval Desk and Exit Settings: eyebrow "Off boarding", one-line subtitles, "Need you" first. Verify with `npm run check`.

## 4. Wrap-up

- [x] 4.1 Run `npm run check` (0 errors), then ask the user to review the heroes:
  - the title is stronger than the figures;
  - context lines are correct;
  - Overview shows 4 figures plus the secondary line;
  - the course page detail line;
  - the dashboard quote placement;
  - the Appraisal pages still look right.
