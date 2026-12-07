## Context

The Off-boarding desks get their look from `DeskShell`: `PageHero` (wrapping `DotRipple` and `StatTile`), an overlapping `grid lg:grid-cols-[320px_1fr]` body using `-mt-12 rounded-b-xl`, `AmberPanel` with rows built from `AttentionItem`, chip tabs and `GlowCta`. Today Appraisal uses a plain `h1` in `+layout.svelte`, then `StageTracker`, then page cards. The two sidebar menus already share the same markup; the only difference is the count badge.

## Goals / Non-Goals

**Goals:** match the Off-boarding visuals by composing the existing components, with minimal new code.

**Non-Goals:** changing appraisal logic or routes; adding a month slider or a `?case=` view; animating the submenu open/close (neither menu animates it today, so that would be a separate change covering both).

## Decisions

1. **Add a thin `AppraisalShell.svelte` instead of reusing `DeskShell`.** `DeskShell` requires `month`, `caseView` and `base` and reads `?case=`, all of which are tied to exit cases. Making those optional would complicate a shell that already works. The new shell is about 40 lines: `PageHero`, then the same grid wrapper, then `AmberPanel` with a `panel` snippet and a `children` snippet for the right side. It copies the `DeskShell` grid classes so both modules look the same.
2. **Each page renders `AppraisalShell`, and `+layout.svelte` only passes `children` through.** The panel actions need page-local handlers: tab switching on My Appraisal, and `openStep` plus the toast on Admin. A config map in the layout couldn't reach those handlers without extra plumbing. The shell still keeps the three screens consistent.
3. **Panel items map onto `AttentionItem`.**
   - me: one item from the logic `ActionCard` uses today. Move that `$derived` into the store as `myAction` so the layout can read it. `ActionCard` is then deleted.
   - team: items from `directReports` + `teamStatus`. The action is `?emp=<id>`.
   - admin: `store.attentionItems`. Pass the existing remind/open handlers through `onaction`.
4. **`CycleSummary` moves into the amber panel** on My Appraisal, below the action. The right side is now `1fr` after a 320px panel, so a second 320px rail would leave too little room.
5. **`AdminTabs` moves into the right-side tab row**, restyled as chips. `NeedsAttention` is removed from `AdminDashboard`, because the panel now replaces it.
6. **Sidebar badges.** Add a `count` to `appraisalLinks` (me: `myAction` is an action ? 1 : 0; team: reports waiting for a rating; admin: `attentionItems.length`) and render the existing badge `<span>` from `deskLinks`.
7. **CTAs.** Wrap the primary submit buttons in `GlowCta`: Submit self-rating, Submit supervisor rating, Launch/advance cycle, Publish.

## Risks / Trade-offs

- [Admin Manage cycle is wide, and the 320px panel reduces its width] → Collapse the panel above the content when `view=manage` and the screen is below `xl`. Otherwise accept the narrower area and check during apply.
- [Hugeicons in `AttentionItem` vs Lucide in appraisal] → Use Hugeicons inside panel items to match Off-boarding. Leave the rest of the appraisal UI unchanged.
- [`StatTile` count-up on string values] → Pass strings ("Self-rating", "4 of 6") directly; they render without tweening.
