## Context

`mdp/+page.svelte` Mine grid renders a `CellGrid` of `RequestCell` cards over `mine` (the person's MDPs). The editor `MdpView.svelte` already derives what we need: `cycle.rules[k]` (min, max), `minimumFor`, `offeringOf(l.offeringId)?.title`, non-rejected counts, and `who.cluster` for Functional. `decisionNotices(m)` gives the notices. See proposal.md.

## Goals / Non-Goals

**Goals:** a useful Mine tab from existing data; one clear action; no empty filler.
**Non-Goals:** changing the editor, the Team tab, stores or approval rules; new data.

## Decisions

- **New `MineSummary.svelte`** in `components/learning-development/mdp/`, props: `mdp`, `cycle`, `who`, `today`, `onstart`. Keeps the page file from growing again. Alternative: inline in the page, rejected (page is already ~330 lines).
- **Reuse editor rules.** Counts, ranges and "pick N more" use the same functions as `MdpView` (`minimumFor`, `rules`, non-rejected count) so the numbers always agree with the editor.
- **Row opens the editor** via `?case=<id>` (same link as the old card); no scroll-to-category in this change.
- **Strip holds the only action.** Start/Continue/Print move from the body button into the strip, replacing the standalone button.
- **Empty sections are not rendered.** Notices and Earlier appear only with data; the cannot-start states render the existing `gateText` alone.
- **Earlier list** is the old card data (`mine` minus the current cycle), as compact rows.

## Risks / Trade-offs

- Numbers could drift from the editor → share the same helpers, no copies of the rules.
- A cycle with no MDP and not eligible shows only text → intended, per the "no filler" request.
