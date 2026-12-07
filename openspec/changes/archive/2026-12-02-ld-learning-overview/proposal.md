## Why

HR and L&D Admins have no way to see how learning is going: who is enrolled, who has finished, who is behind, and how people score on assessments. FDD-02 §4.10 (FR-10.1 to FR-10.4) and §4.4 (FR-4.4, FR-4.5) define these views. Nobody can take a course yet (there is no learner portal), so per-person progress has to be simulated for now, in the same shape the portal will write later.

## What Changes

- A new L&D sub-menu, **Learning Overview**, first in the list, at `/learning-development/overview`.
- **Progress data:** one record per enrollment (training × employee) with:
  - status: not started, in progress or completed;
  - progress %, start and finish dates, lessons done;
  - assessment attempts, each with score, pass or fail, and per-question answers (correct, wrong or skipped);
  - for live trainings, sessions attended.

  The records are generated deterministically from the published trainings and their participants. People added later start as "not started". A dev-simulator action, **Simulate a week**, moves everyone forward.
- **Hero figures:** enrolled, active learners, completed, average progress, pass rate, overdue, and man-hours.
- **"Needs attention" panel:** overdue learners, live trainings with low completion near their finish date, and assessments with a pass rate below 60%.
- **Overview tab** (FR-10.1/10.2):
  - status snapshot (completed, in progress, not started);
  - progress by department;
  - man-hours by department;
  - course operations counts;
  - upcoming live sessions.
- **Courses tab** (FR-4.5, FR-10.4 course status): one row per published training (enrolled, completed, in progress, not started, average progress, average score). Opening a course (`?course=`) shows its **assessment analytics** (FR-4.4): attempts, pass rate, passed and failed, correct vs wrong vs skipped, marks distribution, the hardest questions, and first vs latest attempt.
- **Assessments tab:** pass rate and attempts across courses, a marks distribution, and the hardest questions overall.
- **People tab** (FR-10.3): filters for department, employment type, designation, learning status, course and date range, feeding an employee table (courses, completed, progress, average score, overdue). **Export CSV** applies to the filtered rows (FR-10.4, CSV only).
- Charts are simple bars and stacked bars built with HTML and CSS, with no chart library.

### Assumptions (recommended defaults, accepted by proceeding)
- Simulated progress; all four tabs in this change; visible to L&D Admin and Trainer only (the Employee role sees the existing access message).

### Non-goals
- Manager "my team" views, the learner portal, real attempt capture, certificate analytics (FR-5.3), Excel (.xlsx) export, organization-unit or section filters (they are not in the mock master), and live trainings' assessment analytics.

## Capabilities

### New Capabilities
- `ld-learning-overview`: per-enrollment progress records (simulated for now) and the Learning Overview dashboard with its Overview, Courses (with assessment analytics), Assessments and People tabs, and CSV export.

### Modified Capabilities
_None._

## Impact

- New `src/lib/data/learning-development/progress/` (types, deterministic generator, store, pure metrics).
- New route `src/routes/learning-development/overview/` and components under `src/lib/components/learning-development/overview/`.
- `menu.ts` and the Sidebar icon list (new first item); `LdDevSimulator` ("Simulate a week", "Reset progress").
- No new dependencies.
