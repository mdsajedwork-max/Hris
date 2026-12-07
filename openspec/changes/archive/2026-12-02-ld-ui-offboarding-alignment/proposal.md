## Why

The L&D screens added by `ld-elearning-platform` use their own page frame:
- a small `PageHead` title;
- gradient `StatCard`s;
- tables inside cards;
- bordered chip filters;
- plain `Button` calls to action.

Every offboarding screen, and every L&D admin page built before it, uses one shared frame:
- `PageHero` with `StatTile` figures;
- the amber "Needs you" `AmberPanel`;
- `CellGrid` card lists;
- pill tabs;
- `GlowCta`;
- an item that opens inside the frame.

Moving between Overview or Trainings and the Learn or Teach panels feels like moving into a different product. This change brings the 14 new screens onto the offboarding layout so the module reads as one system.

## What Changes

Every Learn, Teach and Engagement page moves onto the offboarding desk frame: the hero with its figures, the 320px amber panel, and the content section joined under it.
- **Learn Dashboard:**
  - Laid out like the employee's Exit Process page.
  - The hero shows Continue Learning, the figures, and a `GlowCta` Resume.
  - The amber panel holds the Action Center.
  - The right side holds the course journey and the charts.
- **My Courses, Exams, Schedule, Achievements, Library, My Requests:**
  - Each uses the desk frame, with an amber panel of what needs the learner.
  - Lists become `CellGrid` cells instead of tables or separate shadowed cards.
  - A learner course cell follows `CaseCard`: name, segment progress bar (one segment per module or session), due line and on-time mark.
- **Course player:**
  - Opens inside the frame. The hero carries the course title and progress.
  - The left panel is the course outline (amber panel), the way Exit Desk shows a case summary.
  - The right side holds the lesson, quiz or feedback.
- **Test page:**
  - Uses the same frame. The left panel holds the rules and the attempt state; the questions sit on the right.
- **My Teaching, Teaching Analytics, Engagement:**
  - Use the desk frame.
  - Their queues (results to verify, pending redemptions, courses missing content) move into the amber panel.
- **Filters and buttons:**
  - Filters become pill tabs everywhere, including the shared `TimingFilter`, which the admin lists also use.
  - Primary actions become `GlowCta`.
  - New L&D modals open with the dot reveal, as the older L&D editors do.
- **Shared frame components** gain optional extras. Offboarding screens do not pass them, so they look the same:
  - `DeskShell`'s month slider becomes optional.
  - `PageHero` gets an optional actions area for a call to action.
- **Removed:** `learn/PageHead.svelte` once nothing uses it. **No behaviour, data or route changes.**

## Capabilities

### New Capabilities
- `ld-page-shell`: how every L&D page is framed and how its lists, filters, actions, queues and opened items are presented, matching the offboarding flow.

### Modified Capabilities
<!-- None: the e-learning capabilities from ld-elearning-platform are not archived yet, so there are no main specs to modify. Their behaviour is unchanged; only presentation moves to ld-page-shell. -->

## Impact

- **Routes (presentation only):**
  - `src/routes/learning-development/learn/**`
  - `src/routes/learning-development/teach/**`
  - `src/routes/learning-development/engagement/+page.svelte`
- **Components:**
  - `exit-cases/DeskShell.svelte`: optional month.
  - `exit-cases/PageHero.svelte`: optional actions area.
  - `learning-development/TimingFilter.svelte`: pill tabs.
  - New `learning-development/learn/` cells: course, test, request and certificate.
  - `learn/PageHead.svelte`: removed.
  - The new modals (extension, redeem, requisition, Engagement editors) get `reveal="dots"`.
- **Offboarding screens:** no visual change. They do not pass the new optional props.
- **Not in scope:** phone-specific layout work, and any change to data, rules or routes.
