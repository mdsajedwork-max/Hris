## Why

The three Appraisal screens (My Appraisal, Team Appraisals, Appraisal Admin) use a plain header with cards. The Off-boarding desks use a richer layout: an interactive hero with animated figures, an amber "Needs you" panel, chip tabs and glow buttons. The two modules should look and feel the same, and we can get there almost entirely by reusing the Off-boarding components that already exist.

## What Changes

- Replace the plain Appraisal page header with the Off-boarding desk frame:
  - a `PageHero` card (dot-ripple corner, large title, `StatTile` figures that count up)
  - an overlapping two-column body: an `AmberPanel` "Needs you" column (320px) on the left and the working area on the right
- Each of the three submenu screens gets its own hero figures and its own "Needs you" items, all taken from data the appraisal store already has:
  - **My Appraisal**: the current action (what `ActionCard` shows today) and the cycle summary sit in the amber panel. The tabbed sections and the StageTracker fill the right side.
  - **Team Appraisals**: direct reports waiting for a rating and open concerns sit in the amber panel. The team list or the selected employee fills the right side.
  - **Appraisal Admin**: `store.attentionItems` sits in the amber panel and replaces the separate "Needs attention" card. The Dashboard/Manage tabs (`AdminTabs`) move into the tab row on the right side.
- Tabs switch to the Off-boarding chip style (`bg-primary-soft` pill).
- Primary call-to-action buttons switch to `GlowCta`.
- The Appraisal submenu items in the sidebar get the same count badge the Off-boarding desks show.
- No change to the appraisal data, the store logic or the routes.

## Capabilities

### New Capabilities
- `appraisal-desk-layout`: the visual frame, the per-screen hero figures, the "Needs you" panel and the sidebar badges for the three Appraisal screens.

### Modified Capabilities
<!-- none -->

## Impact

- `src/routes/appraisal/+layout.svelte` and the `me`, `team` and `admin` `+page.svelte` files
- One new thin shell component, `src/lib/components/appraisal/AppraisalShell.svelte`
- `src/lib/components/layout/Sidebar.svelte` (badges on the appraisal links)
- `AdminDashboard.svelte` (drops its own `NeedsAttention` card), `CycleSummary` and `ActionCard` placement
- Reused without changes: `PageHero`, `StatTile`, `DotRipple`, `AmberPanel`, `AttentionItem`, `GlowCta`
- No new dependencies
