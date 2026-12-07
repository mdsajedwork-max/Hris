## Why

Appraisal Admin is still a placeholder. HR needs one place to watch cycle progress, handle topic change requests, enter Corp scores, preview the calculation and publish results, and move the cycle between stages.

## What Changes

- **Dashboard** (`/appraisal/admin`): progress KPIs (% topics confirmed, self-ratings submitted, supervisor ratings submitted, open concerns), pending items per supervisor with a **Send reminder** button (mock: shows a confirmation toast), and a grade distribution chart.
- **Topic change requests queue:** every pending request with the employee, topic, reason and suggestion; actions **Approve**, **Edit & Approve** (edit title/description), **Reject with note**. The employee's topic and request status update.
- **Corp scores:** a whole-percentage (0-100) input per employee.
- **Calculation preview:** table of every employee's Self / Supervisor / Corp averages, final points and grade, plus the distribution; HR cannot edit scores directly (per plan; changes only via supervisor).
- **Stage control:** "Advance to <next stage>" with confirmation (e.g. Launch, Close Topic Review, Publish results, Close cycle). The Demo switcher stays for testing.
- **Cycle settings (read-only):** stages and dates, weights, grade scale, comment rule.
- **Placeholder removed** for Admin.

## Capabilities

### New Capabilities
- `appraisal-hr-admin`: dashboard, topic request queue, Corp scores, calculation preview, stage control, read-only settings.

### Modified Capabilities
<!-- None -->

## Impact

- **Files:** `src/lib/stores/appraisal.svelte.ts` (HR actions), new `src/lib/components/appraisal/admin/*`, `src/routes/appraisal/admin/+page.svelte`.
- **Depends on:** `appraisal-team` (supervisor progress feeds the dashboard).
- **Out of scope (later):** cycle setup wizard, templates and bulk assignment, eligibility rules, Excel import/export, delegation/reassignment, edge cases (resignation, transfer), real notifications.
