## Context

The desks already run on v3 (`offboarding-desk-v3-style`): `PageHero` + `DeskShell` without a panel, `MainTabs`, `ActionRows`, `AlertStrip`, `CaseBand`, `DecisionBar`, and `ui/tabs` (`mainTab`, `rowAction`). The Self exit flow draws its own frame:

- Overview: a custom `Card` hero with `DotRipple` and two `GlowCta`s, then a two-column grid (amber "Good to know first" + a rounded journey grid).
- Apply: a custom hero that floods blue/green during the submit handover (`SubmitTransition`), then `SummaryPanel` (an `AmberPanel`) beside the stepper. After submit, `TrackerBody` unrolls in place.
- Tracker: the same flooding hero with `TrackerHeroContent` (headline, sub, "Update request" button), then `TrackerBody`: `AttentionPanel` (an `AmberPanel` of `AttentionItem`s) beside one long section with the stepper, `StageDetail`, `NoticeList`, stage sections, `CommentThread`, `Timeline`, `WithdrawControl`.
- Stage sections use `Section` (title block, kept) around `CellGrid`s and rounded bordered lists.

`SettlementStatement`, `ApprovalChain` and `Timeline` also render in desk case views, always as direct children of DeskShell's `p-6` section, so `-mx-6` works in both places. `SummaryPanel` and the form steps are shared with `exit-desk/create`. `NoticeSummary` is shared with `exit-desk/AcceptPanel` (also a direct child of the section).

## Goals / Non-Goals

**Goals:** every Self exit screen on v3 (P1–P7) with no behaviour or data change; the three shared sections restyled once.

**Non-Goals:** changing `AmberPanel`, `GlowCta`, `CellGrid`, `CaseCard`, `AttentionItem`, `Section`, `ClearanceCell` or `DeskShell` (used by L&D, Appraisal, Exit Desk); the Exit Desk create result view (it still uses `CaseSummary`, owned by the desk change); new data or steps.

## Decisions

**D1. Keep the custom flooding hero, restyle it to `PageHero`'s card.** The green/blue flood and the submit handover are behaviour, and `PageHero` has no flood. The overview, which has no flood, uses `PageHero` directly. The apply and tracker heroes keep their `Card` + `DotRipple` but take PageHero's shape (`!rounded-b-none px-12 py-10`, same title size), and hold no buttons.

**D2. Frame.** Each page renders hero → `-mt-12 overflow-hidden rounded-b-xl bg-surface` → `section.min-w-0 p-6 pt-6`, the tab row as `nav.-mx-6 flex flex-wrap items-stretch border-b` using `MainTabs` (it pads nothing on the right, so its `end` snippet loses the `-mr-6` offset only inside DeskShell; here the nav has no right padding, so `end` is wrapped in a local `ml-auto flex` instead of using `MainTabs`' `end`).

**D3. Edge-to-edge class strings in one place.** A tiny `self-exit/shared/edge.ts` exports `EDGE_GRID` (`-mx-6 grid gap-px border-y border-border-default bg-border-default`), `EDGE_LIST` (`-mx-6 divide-y divide-border-default border-y border-border-default`) and `EDGE_BOX` (`-mx-6 border-y border-border-default`). They replace every `CellGrid` and rounded list in this flow (about 15 sites). Cells keep `bg-surface` and get `px-6` at the outer edges where they hold text.

**D4. Tracker tabs.** `TrackerBody` gets `needs` / `progress` / `activity`, read from `?tab=`. The default is `needs` when the list has items, else `progress`. The attention items move from markup into a builder (`needsItems()` in `AttentionPanel`'s module script) so `TrackerBody` can count them and `AttentionPanel` renders them as full-width rows (icon, title, text, meta, action link/button). Anchor actions become `?tab=progress#handover` / `#clearance-board`. "Reply" navigates to `?tab=progress` (no scroll) and keeps setting the picked stage and marking read. "Update request" moves from the hero to the tab row end (`rowAction()`), shown while `openFixes.length`. `TrackerHeroContent` drops its `onupdate` prop. The apply page's post-submit tracker uses the same `TrackerBody`, so it gets the tabs too; its URL is replaced with the overview's, so `?tab=` links still resolve there.

**D5. Alert strip.** `AlertStrip` with `href="?tab=progress#handover"` when `x.window.state === 'overdue'`.

**D6. Apply form.** One `mainTab` row with a single selected tab ("Submit resignation" · "Step N of 3") so the page has the v3 row. `SummaryPanel` becomes an `EDGE_GRID` of four figures under it (2 columns, 4 on xl), plus the "Talk to your HR partner" line as muted text. `exit-desk/create` drops its grid column and places `SummaryPanel` above its stepper the same way. The step contents keep their form inputs; `StepYou`'s `EmployeeCard` stays (it is a nested identity card, P5 scope).

**D7. Overview.** `PageHero` (title "Leaving the company?", one sentence). Tabs "Good to know · 3" (default) and "Your journey · N" via `?tab=`. Row end: "Read documents" as a square secondary block with `border-l` (it has no action today, and keeps none) and "Start exit process" as `rowAction()`. The "Not sure yet?" note becomes the last row of the Good to know list.

**D8. Shared sections.** `SettlementStatement`: outer `EDGE_BOX` instead of the rounded box; earlier versions as an inset list inside it (nested, so rounded is allowed, but kept simple as hairline rows). `ApprovalChain`: `EDGE_LIST` rows with `px-6`. `Timeline`: the day groups inside `EDGE_BOX`, rows `px-6`. The "Show earlier" link stays below.

**D9. Withdraw.** `WithdrawControl` replaces its two `Button`s with `DecisionBar` (`Send to HR`/`Yes, withdraw` danger first, `Keep my request` second). The question and reason field stay in place above it.

## Risks / Trade-offs

- [Tabs hide sections that were all visible on one page] → "Needs you" is the default only when something is waiting, and every action there jumps to the right place in Progress.
- [Hash links across a tab switch] → SvelteKit scrolls to the hash after client navigation; the target exists once Progress renders.
- [`-mx-6` assumes a `p-6` parent] → True for the tracker section, the apply section and every desk case view that renders the shared sections (checked: `ApprovalCaseView`, `CaseWorkspace`/`ApprovalsPanel`, `AcceptPanel`, `DeptCaseView`, `team-exits/CaseView`).
- [Exit Desk › Create changes slightly] → Only the form column layout; its result view is untouched.
