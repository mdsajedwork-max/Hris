## Context

`ClearancePipeline.svelte` renders an uncarded identity row plus a `grid-cols-7` dot stepper with absolute-positioned connectors. Neighbours (sticky bar, `StageActionController`, `ClearanceMatrix`, `SettlementTopSheet`) all use `bg-surface border border-border-default rounded-xl`. Props (`record`, `onOpenExitInterview`, `onOpenSettlementSlip`) and `shortLabels` stay as-is.

## Goals / Non-Goals

**Goals:** visual parity with neighbouring cards; denser, calmer stepper; zero API change.

**Non-Goals:** changing stage data, status logic, SOP flow, the sticky bar, or `StageActionController`.

## Decisions

- **One card, two zones.** Outer `div` gets `rounded-xl border border-border-default/90 bg-surface` (same shadow token as the unstuck sticky bar). Identity row `px-4 py-3`; rail below with `border-t border-border-default/70`. The divider is a hairline, not a nested panel. *Alt:* separate cards per zone was rejected as nested/modular.
- **Tab-rail over dots.** Each step = `flex-1 min-w-[88px]` column: top a `h-0.5` bar (full column width, 2px gap between columns), below it `01` in `tabular-nums text-[10px] text-text-muted` and short label in `text-xs`. State colours: completed `bg-status-present` / `text-text-secondary`; current `bg-primary` / `font-extrabold text-primary` with owner caption `text-[10px] text-text-muted`; upcoming `bg-border-default` / `text-text-muted`. Bars on top (not bottom) keep the rail visually attached to the divider. *Alt:* continuous track with ticks (E) or inline list (F) were not selected.
- **No shape-based emphasis.** Current step uses colour and weight only; no ring, no filled background, no radius on bars (`rounded-none`) so nothing reads as a capsule.
- **Responsive.** Rail wrapper `overflow-x-auto` with `min-w` per step so all seven stay legible and scroll inside the card; identity row stacks (`flex-col md:flex-row`) as today. Existing `hidden sm:block` label hiding is removed since scroll replaces it.
- **Tooltips.** Keep native `title` for per-step detail and the SOP reference on the rail wrapper.

## Risks / Trade-offs

- [Thin 2px bars may be low contrast in dark mode] → use the existing status/primary tokens which are already theme-scoped; verify via `npm run check` and user review.
- [Horizontal scroll on phones hides later steps] → current step is at most step 7 and `min-w` keeps ~4 steps visible; acceptable for glanceable progress.

## Revision: current-stage focus (replaces tab-rail)

User feedback: the tab-rail still read as detached and text-heavy with weak guidance.

- **Hierarchy over enumeration.** One row: identity (fixed ~300px) | progress (flex) | icon actions. The current stage name is the headline; "N/M units cleared" or "Step N of 7" and "Next X" are muted secondary text. Stage labels move to segment tooltips.
- **Segmented bar.** Seven `h-1.5` square segments, `gap-1`. The clearance segment fills by `cleared / clearances.length` so the bar carries real progress, not just position. *Alt:* labelled tab-rail was rejected as too much text.
- **Redundancy removed.** Overall-status label dropped (the headline says it); department/jobstation moved to tooltip; action labels become icon tooltips.
