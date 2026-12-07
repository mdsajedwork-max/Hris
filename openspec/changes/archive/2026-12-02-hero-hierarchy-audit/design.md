## Context

- **The shared hero.** `PageHero` takes `{ title, sub, stats, fancy, actions }`. Its size and spacing today:
  - title `text-[clamp(1.5rem,3vw,2.5rem)] font-bold`;
  - sub `text-base`;
  - figures `StatTile` `text-4xl font-extrabold`, rendered as `dd` before `dt`;
  - padding `px-16 py-14`, `min-h-[220px]`.
- **`DeskShell`** forwards `title`, `sub`, `stats` and `heroActions`. It is used by every L&D Learn, Teach and Manage page and every Off boarding desk.
- **Other users of `PageHero`.** `AppraisalShell` uses it directly, and so do some older L&D admin pages (Overview, Trainings, Course Builder, Certificates, Invitations, Library, Needs, Participants, Responses).

## Goals / Non-Goals

**Goals:**
- One hero hierarchy, enforced mostly by the shared component.
- Per-page copy and figures follow the rules in the spec.

**Non-Goals:**
- Phone layouts.
- The `self-exit-process` landing hero.
- Changing the figure numbers themselves.

## Decisions

### D1. PageHero inputs and layout
New optional props: `eyebrow?: string`, `meta?: string`, and `belowSub?: Snippet` (the quote).

`stats` keeps its type. `PageHero` renders `stats.slice(0, 4)` as headline figures and the rest as a secondary line, each written as `value label` and joined with a separator (`·`).

The order is: eyebrow, title, meta, sub, belowSub, figures, secondary line, actions.

| Element | Style |
|---|---|
| Eyebrow | `text-[11px] font-semibold uppercase tracking-wider text-text-muted` |
| Title | `text-[clamp(1.75rem,3vw,2.75rem)] font-bold leading-tight` |
| Meta | `text-sm text-text-secondary`, items joined with `·` (the caller passes the string) |
| Sub | `text-base text-text-secondary max-w-xl` |
| Padding | `px-12 py-10`, `min-h-0` |

Capping figures inside `PageHero` keeps every caller honest without editing each list first. Callers still order their figures so the action count comes first.

### D2. StatTile
- The value drops to `text-3xl font-extrabold` (30px). The title's minimum is 28px and its desktop size is about 40px, so the title stays dominant.
- The markup becomes `<div><dt>label</dt><dd>value</dd></div>`. A flex column with `order` keeps the label visually below the value.
- The count-up, the tone dot and the hover line are unchanged.

### D3. DeskShell passthrough
`DeskShell` gains optional `eyebrow` and `meta` props and a `heroBelowSub` snippet, all forwarded to `PageHero`.

### D4. Eyebrow values
Each page passes its context line as a literal ("Learning & Development · Learn", "· Teach" or "· Manage", or "Off boarding"). The panel of a page never changes, so a path helper was not needed. The course player and test page pass their own trail ("Courses & Trainings › Course", "› Training" or "› Test").

### D5. Per-page copy pass
Each page's `sub` is cut to one sentence of at most about 90 characters, with system and sample-data notes removed. Its `stats` are reordered so the action count comes first and labelled "Need you". Pages with more than 4 figures keep them in order; `PageHero` moves the extras to the secondary line.

On the course player and test page:
- title and progress figures stay numbers only;
- the `meta` line becomes category · code · trainer · due / "Completed" / "Overdue since …";
- the "Complete by" / "Status" figure is removed.

The test page keeps its figures as numbers (questions, minutes, pass %, attempts left, best %).

### D6. Dashboard quote
The quote moves from `heroActions` to `heroBelowSub`, as `text-sm` italic with a left rule.

## Risks / Trade-offs

- [Appraisal inherits the figure cap and new sizes] → Appraisal shells pass at most 4 figures today; this is checked in the user test. No eyebrow is added there unless asked.
- [The figure cap hides a figure some admin relies on] → It still shows in the secondary line, with the same value.
- [The `dt`/`dd` swap could shift layout] → A flex column with `order` keeps the visual position; checked on the desks.
