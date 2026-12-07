## Context

`ClearancePipeline.svelte` renders one bordered card containing an employee info bar (avatar, name, code chip, status pill, meta line, two bordered buttons), a divider, and a 7-card grid (Step chip, status icon, name, owner, date) with a long SOP title row. Stage data: `record.stages` (id, name, owner, status, slaDays, date). The stage action banner below already states the current action, so the stepper only needs to show progress.

## Goals / Non-Goals

**Goals:**
- One flat, compact block (~110px) with clear hierarchy: employee, then progress.
- No capsules, bordered chips or boxed cards.

**Non-Goals:**
- Changing props, callbacks, stage data or the action banner.
- Restyling other page sections.

## Decisions

### Decision 1: Single flat block
Drop the outer `rounded-xl border` card and the divider; the block sits on the page background with modest vertical padding. Row 1: avatar + name/code/status on the left, quiet actions on the right. Row 2: muted meta line. Row 3: stepper.

### Decision 2: Status as dot + text, code as plain text
Reuse the existing status colour mapping (dot colour + text colour) without background or border. Employee code becomes muted `tabular-nums` text next to the name.

### Decision 3: Quiet actions
Top-Sheet and Exit Interview become text buttons with icon (`text-text-secondary`, hover text-primary and underline), no border or shadow; Exit Interview keeps its green/amber dot.

### Decision 4: CSS dot-and-line stepper
A grid of seven equal columns. Each column: a dot (20px; done = solid green with check, current = 24px with soft ring, upcoming = hollow grey) and a label below. Connectors are drawn as half-width lines left and right of each dot (green if the step is done or current's left side, grey otherwise), so the line is continuous and no extra elements are needed. Short labels come from a small map keyed by stage id (1 Resign, 2 HR, 3 Clearance, 4 Top-Sheet, 5 IAC, 6 GCPO, 7 Pay), falling back to the full stage name when an id is unknown. The current step shows its owner in a second, smaller line. Each column has a `title` tooltip with full name, owner and date; the SOP reference is a `title` on the stepper container.

### Decision 5: Responsive
Below `sm`, hide labels except the current one and keep the dots row; no horizontal scroll.

## Risks / Trade-offs

- Short labels are hard-coded per stage id; new stages would fall back to full names.
- Tooltips via `title` are not touch-friendly; the current step's owner is always visible, and the action banner below gives the detail.
- Removing the card boundary needs a quick visual check that the block still separates from the banner below.
