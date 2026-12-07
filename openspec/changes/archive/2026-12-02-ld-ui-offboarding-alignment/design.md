## Context

See proposal.md for why. The current state that shapes the approach:

- **The offboarding frame.**
  - `DeskShell` composes `PageHero` + `AmberPanel` + content; `?case=` opens an item; a `summary` snippet replaces the panel while an item is open.
  - The props `month` (with `MonthSlider`), `tabs` and `grid` are required today.
  - `PageHero` has `title`, `sub` and `stats` but no actions area. The employee Exit Process page hand-builds its hero card to fit a `GlowCta`.
- **Building blocks to reuse:**
  - `AmberPanel` + `AttentionItem` (hugeicons icons) for the left panel.
  - `CellGrid` (merged 1px borders) with `CaseCard`-style cells for lists.
  - `StatTile` figures inside `PageHero`.
  - `GlowCta` for primary actions.
  - `Modal reveal="dots"` for dialogs.
- **What the 14 new screens use instead:**
  - `learn/PageHead` and `StatCard` gradients;
  - tables inside `Card`;
  - `rounded-full` bordered chips (including the shared `TimingFilter`);
  - `Button` for primary actions;
  - plain `Modal`s.
- **Data the panels need already exists.** `actionCenter`, `testState`, `pendingResult`, `leftBeforeFinal`, `attention` in `metrics.ts`, the request store and the engagement store already compute what each panel shows. This is presentation work.
- **Constraints:** no phone-specific work in this change (user decision); `npm run check` plus a user test per group.

## Goals / Non-Goals

**Goals:**
- Every Learn, Teach and Engagement page is built from the offboarding building blocks, with no new visual language.
- Offboarding screens are pixel-identical afterwards.

**Non-Goals:**
- Phone layouts.
- Changing data, rules, routes or copy beyond panel and row text.
- Restyling the older L&D admin pages that already match.
- Moving the Overview report tables to cells.

## Decisions

### D1. Reuse DeskShell; widen it with optional props
Learn, Teach and Engagement pages render through `DeskShell`. Two small additions keep offboarding unchanged:
- **`month` becomes optional.** `MonthSlider` renders only when it is passed. Today it is `$bindable()` and required; offboarding desks keep passing it.
- **`PageHero` gets an optional `actions` snippet** under the figures. `DeskShell` passes a new optional `heroActions` snippet through to it. The Learn Dashboard uses this for the Continue Learning `GlowCta`.

**Alternatives considered:**
- An L&D copy of the shell. Rejected: two frames drift apart again.
- Hand-rolling the `-mt-12` grid on each page, as the older L&D admin pages do. Rejected: 14 copies of the same markup.

### D2. Panels from existing selectors, shown with AttentionItem
Each page builds its panel rows from the selectors it already uses:
- **Dashboard:** `actionCenter`.
- **Exams:** `testState === 'available'`.
- **My Requests:** pending items.
- **Achievements:** pending certificates and redemptions.
- **My Teaching:** content gaps and verification queue.
- **Engagement:** pending redemptions and out-of-stock gifts.
- **Teaching Analytics:** `attention`, scoped to the trainer.

One small mapper, `learn/panelIcon.ts` (action kind to hugeicon), keeps the icons consistent, the same way `ActionList`'s `ICON` table does. Rows use the `panel` snippet of `DeskShell`, not `ActionList`, because `ActionList` is typed to exit-case action kinds.

### D3. Cells, not tables
New cell components live in `learning-development/learn/`:
- **`CourseCell`:** the `CaseCard` layout, with one segment per module (e-learning) or per session (live training). Filled segments are done modules or attended sessions; the current one is half-tone. It shows a status line and a due line with days left or overdue.
- **`TestCell`, `RequestCell`, `CertificateCell`:** one cell per row of today's tables, keeping the same facts and actions.

Lists render in `CellGrid` with `sm:grid-cols-2 2xl:grid-cols-3`, the Team Exits columns.

Engagement keeps tables only for the editable admin catalogues (Rewards, FAQ, Circulars, Quotes): they are admin data-entry grids with row actions, closer to the existing admin tables. The Redemptions queue becomes cells.

`TrainingCard`'s learner variant is retired in favour of `CourseCell`. The admin variant stays: the admin catalogues already match.

### D4. Opened items use `?case=`-style framing
The player and test pages keep their routes (`/learn/courses/[id]`, `/learn/courses/[id]/test`), so links and progress keep working. Each renders `DeskShell` with:
- **hero:** the course title, the progress figures and the back link;
- **`summary` snippet:** the left panel, an `AmberPanel` holding the outline (player) or the rules and attempt state (test), as Exit Desk's `CaseSummary` does;
- **`caseView` snippet:** the lesson, quiz, feedback or questions.

The page gives `DeskShell` a selected id with no query string, so the item view shows directly. This needs a `selected` prop, alternative to the `case` query parameter, added to `DeskShell` as an optional input. Offboarding keeps using `?case=`.

### D5. One filter style
- `TimingFilter` and the My Courses / Library chip groups switch to the pill-tab markup (`rounded-lg`, `bg-primary-soft` when active, count in `text-text-muted`) with `role="tab"` and `aria-selected`, as Team Exits does.
- Where a page has both tabs and filters (My Courses: Mine/Browse plus status filters), the page tabs stay in the hero row and the filters sit in the shell's tabs row.

### D6. Actions and dialogs
- **`GlowCta`** for the page or cell's primary action: Resume, Start the test, Redeem, New training, New requisition, Add gift, Send request in dialogs.
- **Outline `Button`** for secondary actions.
- Every new L&D `Modal` passes `reveal="dots"`:
  - ExtensionRequest, Request to join, Redeem, New requisition;
  - the Engagement editors, the Library item view and the certificate view.

### D7. Figures move onto the hero
- `StatCard` and gradient tiles are replaced by `PageHero` `stats` (`StatTile`).
- `tone` marks attention (`late` for pending, `absent` for overdue), as on the desks.
- The Dashboard's second figures row folds into the hero, keeping at most 6 figures. The rest stays visible in the cells.

## Risks / Trade-offs

- [Widening shared offboarding components could change their look] → Every new prop is optional with today's behaviour as the default. Each offboarding desk is re-opened in the user test for that task group.
- [Course player in a 320px left panel shrinks the video column] → The left panel is the same width as on Exit Desk. The video keeps `aspect-video` in the content area, which is wide on desktop. Phones are out of scope, by decision.
- [Hero adds height above the player] → The hero shows title and progress only (no long description), so the lesson is reachable without much scroll. If it feels heavy in testing, the hero sub line is dropped for the player.
- [Losing table density on Exams and Requests] → Cells show the same facts. Learners have few rows, so density is not a concern.

## Migration Plan

Presentation only:
- No data, storage or route changes.
- Rollback is reverting the files.
- `learn/PageHead.svelte` and the learner variant of `TrainingCard` are deleted only after no page imports them (last task).
