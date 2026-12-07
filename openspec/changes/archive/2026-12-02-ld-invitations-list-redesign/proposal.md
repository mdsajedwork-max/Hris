## Why

The Invitations body renders one card per batch in a 2-3 column grid with only Mandatory/Optional chips and a title search. At hundreds of batches it becomes an unsorted wall of ~6 cards per screen: no way to find who is behind, what went out recently, or whether a given person was invited. The batch detail has the same problem one level down: an unpaged recipient table below a large email preview.

## What Changes

- Replace the card grid with a dense, sortable table (one row per batch) and page it (25 rows per page).
- Replace the Mandatory/Optional chips with status tabs **Behind / All / Done** (with counts); Mandatory/Optional moves to a row marker and a small kind filter.
- Add a "Sent within" filter (30 days, 90 days, 12 months, all time).
- Search matches training title **and** recipient name or employee ID.
- When a training has more than one batch, rows show "Send N of M" so repeat sends read as one training.
- Batch detail: recipients come first, with status tabs (All / Not started / In progress / Completed), search and paging; the email preview and reminder history move below into a collapsible section.
- **BREAKING (UI only)**: `BatchCard.svelte` is removed; the Mandatory/Optional chips are gone.
- Unchanged: hero figures, Needs attention panel, `?batch=` deep link, reminder action.

## Capabilities

### New Capabilities
- `ld-invitations-list`: how the Invitations outbox list and batch detail present, filter, sort and page batches and recipients at scale. Supersedes the presentation parts of the "Invitations outbox" and "Batch detail and email preview" requirements in the unarchived `ld-invitations` change.

### Modified Capabilities
<!-- none: openspec/specs has no archived ld-invitations spec yet -->

## Impact

- `src/routes/learning-development/invitations/+page.svelte` (body rewrite)
- `src/lib/components/learning-development/invitations/BatchView.svelte` (reordered, recipient filter and paging)
- `src/lib/components/learning-development/invitations/BatchCard.svelte` (deleted)
- `src/lib/data/learning-development/invitations.ts` (pure filter/sort/page helpers)
- `src/lib/data/learning-development/training/selfcheck.ts` (assertions for the helpers)
- No data model, store or dependency changes.
