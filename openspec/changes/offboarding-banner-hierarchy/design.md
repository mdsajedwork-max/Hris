## Context

`StageActionController.svelte` renders a header row (icon, capsule, stage name, owner, SLA/status pill), a divider, then a body with bold message, muted explanation and action buttons, switching on `activeStage.id`. The final stage already has a green full-bleed style from `offboarding-final-banner-silk`.

## Goals / Non-Goals

**Goals:**
- One consistent, scannable layout for stages 3-8.
- Action-first copy, minimal text.

**Non-Goals:**
- Changing stage logic, confirm dialog, or callbacks.
- Changing the green/silk visuals beyond text colours.

## Decisions

### Decision 1: Single content column + action column
Layout: icon | text column (eyebrow, headline, meta) | actions (right, wraps below on mobile). Removes the header/body split and divider.

### Decision 2: Copy driven by a per-stage lookup
Derive `eyebrow`, `headline`, `meta` from `activeStage.id`, `unclearedCount`, `record.settlement.netPayable`, `record.bankName`, `record.bankAccountNo` and `record.lastWorkingDay`; the template renders them once instead of repeating markup per stage. Meta line joins owner and SLA with a middle dot.

### Decision 3: Button hierarchy
Primary = existing filled button (stage colour). Secondary = outlined/neutral. Clause numbers stay in button labels only.

## Risks / Trade-offs

- Dropping the explanatory sentence removes clause context for 6.1.5/6.1.6/7.13 except where in button labels; accepted per user request.
- Stage 3 with all cleared keeps a headline "Proceed to top-sheet calculation" to preserve the single next action.
