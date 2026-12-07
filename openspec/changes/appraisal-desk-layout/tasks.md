## 1. Shell and data

- [x] 1.1 Create `src/lib/components/appraisal/AppraisalShell.svelte` composing `PageHero` + the DeskShell grid wrapper + `AmberPanel` (`panel` snippet) + `children`; verify `npm run check` passes
- [x] 1.2 Move the `ActionCard` action derivation into `appraisalStore` as `myAction`, and add `teamWaiting` (reports needing my rating or with an open concern); verify `npm run check` passes

## 2. Layout and pages

- [x] 2.1 Reduce `src/routes/appraisal/+layout.svelte` to a pass-through; each page renders `AppraisalShell` with its own title, stats and panel; keep the non-HR admin no-access branch; verify the hero and panel appear on all three routes
- [x] 2.2 My Appraisal: remove `ActionCard` and the right `CycleSummary` rail; put `CycleSummary` in the panel; switch the section tabs to chip style; keep `StageTracker` on the right; verify the panel action opens the right tab
- [x] 2.3 Team Appraisals: build panel items linking to `?emp=<id>`; keep `StageTracker` and the list/detail view on the right; verify the item opens the employee
- [x] 2.4 Appraisal Admin: put `store.attentionItems` in the panel (with remind/open handlers); remove `NeedsAttention` from `AdminDashboard`; move `AdminTabs` into the right tab row as chips; verify the Dashboard and Manage views still switch via `?view=`
- [x] 2.5 Wrap the primary CTAs (submit self-rating, submit supervisor rating, launch/advance, publish) in `GlowCta`; verify `npm run check` passes

## 3. Sidebar and verification

- [x] 3.1 Add `count` to `appraisalLinks` in `Sidebar.svelte` and render the existing desk badge markup; verify the badge hides at 0
- [x] 3.2 Delete `ActionCard.svelte` if it is unused, and `NeedsAttention.svelte` if it is unused; verify with grep and `npm run check`
- [ ] 3.3 User check: all three screens at desktop and mobile width, in light and dark mode, with reduced motion

## 4. Body clean-up (follow-up request)

- [x] 4.1 Replace every appraisal `Card` box with the Off-boarding `Section` block (title + sub on the surface); verify no `<Card` left in appraisal components and `npm run check` passes
- [x] 4.2 Turn stacked per-item boxes into one merged hairline grid, notes into left-rule callouts, KPI cards into open `StatTile` figures, and sub-tabs into chips; verify `npm run check` passes
- [x] 4.3 Rebuild `StageTracker` as the "Your journey" bento grid and reuse it as the Admin Manage-cycle stepper (`selected`/`onSelect`); verify `npm run check` passes
