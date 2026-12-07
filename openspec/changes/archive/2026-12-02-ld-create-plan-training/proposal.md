## Why

The L&D sub-menu "Create / Plan Training" is an empty placeholder. FDD NL/HRIS/2026/FDD-02 (v1.1) defines the authoring side of the module: courses (§4.1), categories (§4.2), assessment rules set at authoring time (FR-4.1), and instructor-led sessions with a facilitator directory (FR-6.1, FR-6.2). Every later L&D screen (assignment, exams, certificates, the learner portal) needs this catalogue to exist first.

## What Changes

- Replace the placeholder at `/learning-development/create-plan-training` with a **Training Desk**. It uses the offboarding desk look: a `PageHero` with headline figures, an amber "Needs attention" panel, tab chips, search and filters, and a card grid.
- Add a **Create training** page (`/learning-development/create-plan-training/create`). It is a stepped form styled like the offboarding "Create an exit" page: a hero card, a `Stepper`, and a live summary panel. The first step picks the kind of training:
  - **E-learning course**: the FR-1.1 fields, FR-1.2 flags, FR-1.3 visibility, the FR-1.4 email template, and FR-4.1 assessment rules.
  - **Instructor-led training**: the FR-6.1 fields, plus planned sessions with a date and a facilitator from the directory.
- Training lifecycle status: Draft, Pending, Published, Archived (FR-1.7). Every edit records who made it and when (FR-1.6).
- Open a training in place (`?training=<id>`) to view it, edit it, change its status, or duplicate it.
- A **Settings** area on the desk for **Categories and sub-categories** (FR-2.1) and the **Facilitator directory** (FR-6.2): create, edit, activate or deactivate, and delete only when nothing uses the item.
- Front-end only. Data is seeded mock data kept in local storage, the same approach offboarding uses.

### Non-goals
- Assignment and enrollment, invitations, attendance, certificates, exams, the learner portal, reports, and the other L&D sub-menus.
- Lesson and content upload inside a course. The FDD does not define it yet.
- Course rating (FR-1.5). It needs learner feedback, which does not exist yet.
- Role gating and a dev simulator. The desk is treated as the L&D Admin/Trainer screen.

## Capabilities

### New Capabilities
- `ld-training-planning`: create, edit, and lifecycle e-learning courses and instructor-led trainings, plus their categories and the facilitator directory, in a desk-style admin screen.

### Modified Capabilities
_None. `openspec/specs/` has no existing capabilities._

## Impact

- `src/routes/learning-development/create-plan-training/` (new static route, which takes precedence over `[section]`)
- `src/lib/data/learning-development/` (new types, seed data, and store)
- `src/lib/components/learning-development/` (new components)
- Reuses `PageHero`, `AmberPanel`, `AttentionItem`, `DotRipple`, the `ui` kit (`Card`, `Stepper`, `Input`, `Select`, `Toggle`, `Textarea`, `Button`, `Badge`), and `self-exit/storage`.
- No new dependencies.
