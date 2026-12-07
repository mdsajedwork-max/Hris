## Why

The learner menu has nine items and Library and Courses & Trainings overlap: both are "things L&D offers me". Browse (optional courses) and the Knowledge Library are both discovery; splitting them across two menu items, with Notices and FAQ bundled into Library, makes the Learn side feel crowded. This is the first step of simplifying the Learn panel page by page.

## What Changes

- Remove **Library** from the Learn menu; Courses & Trainings becomes the single place for courses, trainings and reference material.
- Rename the **Browse** tab to **Explore**. Explore shows two pill views: **Courses** (optional courses to request, as Browse today, FR-9.5) and **Materials** (Knowledge Library items with search and All/Favorites, FR-9.11).
- **Notices** (FR-9.12) leave the library page: new notices (last 14 days) appear in the Dashboard "Needs you" panel; the full list, with All/Circulars, opens from a **Notices** link on Courses & Trainings.
- **FAQ** (FR-8.2) leaves the tab row and opens from a **Help** link in the Courses & Trainings header.
- `/learning-development/learn/library` redirects to the matching new view (`?tab=notices` → notices, `?tab=faq` → FAQ, otherwise Explore → Materials). Old links (e.g. seeded circular links) keep working.
- `?tab=browse` keeps working and opens Explore → Courses.
- Admin Manage → Library (knowledge-library) is unchanged.

## Capabilities

### New Capabilities
- `ld-learn-explore`: the merged Courses & Trainings learner page — menu, Explore tab with Courses and Materials views, where notices and FAQ live for learners, and the redirect from the old Library address.

### Modified Capabilities
<!-- No main specs exist under openspec/specs yet; the affected behaviour (ld-courses-and-trainings Browse tab, ld-engagement learner Library tabs) lives in unarchived changes and is superseded by ld-learn-explore. -->

## Impact

- `src/lib/data/learning-development/menu.ts` — drop the `learn/library` item.
- `src/routes/learning-development/learn/courses/+page.svelte` — Explore tab (Courses/Materials), Notices and Help entry points.
- `src/routes/learning-development/learn/+page.svelte` — new notices in the Needs-you panel.
- `src/routes/learning-development/learn/library/` — page replaced by a `+page.ts` redirect.
- Library item card, item modal, notices list and FAQ list move out of the library page into small learner components for reuse.
- No store, data or admin changes.
