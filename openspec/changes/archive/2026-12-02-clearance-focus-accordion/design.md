## Context

`ClearanceMatrix.svelte` is already a flat `divide-y` list with a generic `checklistFor(deptId)`, `statusOf(dept)` tone helper, and per-case checklist persistence via `checkStore` (`restore`/`snapshot` + `$effect.pre` on `record.enroll`). Authorization calls `onToggleClearance(deptId, resolution?)`, which updates `records` in the page; a cleared unit then arrives back with `status: 'Cleared'`. The project has `ui/Button.svelte` (variants `primary | secondary | outline | ghost | danger | soft`, sizes, `leadingIcon`/`trailingIcon` snippets) and the icon-tile tone pattern in `appraisal/admin/NeedsAttention.svelte` (`w-8 h-8 rounded-lg` + `bg-status-*-bg text-status-*-text`).

## Goals / Non-Goals

**Goals:** one focus at a time; no dead controls; design-system parity; keep all gate logic and persistence.

**Non-Goals:** enforcing sequential authorization, changing clearance data or page handlers, undo of an authorization.

## Decisions

- **Expanded state is local UI state.** `let openId = $state<string | null>(null)`. A `nextUp` derived = first dept where `status !== 'Cleared'` and not (Finance with upstream pending). An `$effect` keyed on `record.enroll` and the cleared count sets `openId = nextUp?.deptId ?? null`, so focus advances automatically after the parent marks a unit cleared and resets on case switch. Manual clicks set `openId` directly and are not overridden until the next case switch or clearance. *Alt:* opening via callback after `onToggleClearance` was rejected — the parent update is the source of truth.
- **Row = header button + optional body.** Header is a full-width `<button aria-expanded aria-controls>` containing tile, name, responsible, key fact, chevron. Body renders under `{#if openId === dept.deptId}` with `transition:slide={{ duration: 150 }}`. No nested cards: the expanded row gets only a subtle `bg-inset/50` background to mark focus.
- **Key fact helper.** Extend `statusOf` into `factOf(dept)` returning `{ tone, text }` per the spec's collapsed facts; the same tone maps to rail tiles and header tiles.
- **Tiles reuse NeedsAttention tones.** `toneTile: ok → bg-status-present-bg text-status-present-text`, `warn → status-late`, `danger → status-absent`, `muted → bg-inset text-text-muted`. Cleared tiles swap the dept icon for `Check`.
- **Unit rail.** Row of 8 `w-7 h-7 rounded-lg` tile buttons in the header with `title` = dept name + fact; click sets `openId` and calls `document.getElementById('dept-' + id)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })`.
- **Actions via `Button`.** `size="sm"`: `primary` Authorize (rendered only when `checked === items.length`), `danger` Resolve & authorize, `outline` Fill exit interview. Removes `btnPrimary` string.
- **Keyboard.** `onkeydown` on headers: ArrowUp/ArrowDown focus sibling header via a `headers: HTMLButtonElement[]` bound array; Enter/Space are native button behaviour.
- **Tick feedback.** Checkbox square gets `transition-transform` with `scale-110` briefly via `active:scale-90` — CSS only, no JS timers.

## Risks / Trade-offs

- [Auto-advance may move focus away from a row the user was reading] → only fires on clearance count change or case switch, never on ticking.
- [Rail duplicates row info] → rail is navigation and overview; rows stay the source of detail. Tiles are small and muted except for their tone.
- [Hidden checklists in collapsed rows could be overlooked] → collapsed fact shows remaining checks count, and next-up auto-expands.

## Revision: richer expanded card

User feedback: the open row was too minimal (no card, no system colours, unstyled checkbox, no hierarchy).

- Every unit is a bordered surface card; the open one is elevated (shadow) with a 4px tone accent bar on the left.
- Status shows as a tone badge (`rounded-md`, status `-bg` / `-text` tokens) rather than bare text.
- Open card body has three sections: a meta grid (SLA, sign-off by, note / cleared on), a "Verification" block with a small progress bar and selectable checkbox rows (18px custom checkbox, `primary-soft` when checked, SOP clause on the right), and a footer strip (`bg-surface-alt/50`, top border) with hint + action.
- Authorize stays visible in the footer and uses `Button`'s disabled state until ready, giving the card a stable anchor; this replaces the earlier ready-only rule.
- AEFPS options become two selectable option tiles; HR uses `Button` `soft`.
