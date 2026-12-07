## Why

The Manage → Learning Overview "Overview" tab reads as four numbers. Its charts (status donut, learning journey, department progress and man-hours, catalogue, upcoming sessions) sit far down a long page under small headings, without panels, so it does not look or work like a dashboard.

## What Changes

- Lay the Overview tab out as a grid of bordered chart cards, each with a title and a one-line explanation:
  1. KPI row: the four insight tiles as coloured cards with their mini chart (ring, columns, delta) prominent.
  2. Status donut | Learning journey funnel.
  3. Progress by department (full width, company-average line).
  4. Man-hours by department | Coming up (session timeline).
  5. Catalogue as one stacked bar (published, pending, draft; e-learning vs live) instead of four plain counts.
  6. Top performers (admins) at the bottom.
- Charts stay clickable as today (donut → People by status, columns → People by department).
- Check that every chart renders with seeded data; fix any chart that does not.

Assumption (the user did not say whether the charts render today): the charts work and the problem is presentation; if one does not render it is fixed as part of this change.

## Capabilities

### New Capabilities
- `ld-overview-dashboard`: how the Learning Overview tab presents L&D figures.

### Modified Capabilities

## Impact

- `overview/OverviewTab.svelte` (layout, catalogue bar, card wrapper), possibly `overview/InsightTile.svelte` (tile emphasis). Existing `Donut`, `Funnel`, `Columns` and metrics are reused; no data changes.
