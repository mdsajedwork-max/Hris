## Why

A UX audit of the hero section on the Learning & Development and Off boarding pages found the reading order inverted and the content overloaded:
- **Figures outrank the title.** Headline figures (36px extra-bold, up to 7 per page) are visually stronger than the page title (24–40px bold).
- **No context.** Nothing says which module or panel a page belongs to; "Library" exists in both Learn and Manage.
- **Overlong subtitles.** They run to ~140 characters and mix in system notes ("simulated sample data").
- **Words and dates as figures.** Course and test pages show dates and words ("Complete by 10-Nov-2026", "Completed", "#3") in figure type.
- **Metadata posing as a description.** "category · code · trainer" sits in the subtitle slot.
- **Wrong order on the Learn dashboard.** Its quote sits after the figures.
- **Inconsistent labels.** The "needs you" count is worded differently on each page.

## What Changes

- **Shared hero (`PageHero` and `StatTile`):**
  - **Order:** an optional **context line** (eyebrow: module · panel) above the title.
  - **Sizes:** the title is the largest text. Figures drop to 30px, so they never outweigh it.
  - **Detail line:** an optional **meta** line under the title for item details (category, code, trainer, due date, status).
  - **Hero slot:** an optional slot directly under the subtitle (the dashboard quote).
  - **Figures:** at most **4 headline figures**. Any extra figures render as one small secondary line, "148 enrolled · 68% pass rate · 240 h".
  - **Spacing:** tighter padding (desktop).
  - **Accessibility:** the figure label comes before its value in the markup (`dt` before `dd`). Visual order is unchanged.
- **`DeskShell`** passes `eyebrow`, `meta` and the hero slot through.
- **Every L&D and Off boarding hero page:**
  - an eyebrow ("Learning & Development · Learn | Teach | Manage", or "Off boarding");
  - a one-sentence subtitle of at most ~90 characters, with no system or sample-data notes;
  - figures cut to at most 4, action count first, with the rest moved to the secondary line;
  - "Need you" as the single label for the action count.
- **Course player and test page:** the eyebrow becomes the trail ("Courses & Trainings › Course" / "› Test"). Category, code, trainer and due/status move to the meta line. Headline figures are numbers only.
- **Learn dashboard:** the quote moves to the slot under the subtitle, before the figures.

## Capabilities

### New Capabilities
- `hero-hierarchy`: the order, sizes and content rules of the page hero across Learning & Development and Off boarding.

### Modified Capabilities
<!-- None archived. Presentation of ld-page-shell (unarchived) is refined. -->

## Impact

- **Shared:** `src/lib/components/exit-cases/PageHero.svelte`, `StatTile.svelte`, `DeskShell.svelte`.
- **Routes:**
  - 22 pages in `src/routes/learning-development/**`;
  - 5 pages in `src/routes/offboarding-management/*`, plus their shared desk shells.
- **Appraisal is affected by the shared parts.** `AppraisalShell` also uses `PageHero`, so it gets the size, padding and 4-figure changes but no eyebrow unless it is added there. This is noted for the user test.
- **Assumption (the user did not answer the question):** the headline figures are capped at 4, with extras in a secondary line. This was the recommended option.
- **Not in scope:** phone layouts; the self-exit landing hero (`self-exit-process`, a hand-built marketing hero).
