## 1. Data helpers

- [x] 1.1 Add `sendIndex`/`sendCount` to `BatchRow` in `batchRows()` (group by `trainingId`, numbered by `sentAt`). Verify: selfcheck asserts a training with two batches yields 1/2 and 2/2.
- [x] 1.2 Add `listBatches(rows, { tab, kind, since, q, sort, dir }, today)` returning `{ rows, counts }` in `invitations.ts`; search matches title or recipient name/ID. Verify: selfcheck asserts Behind/Done split, kind filter, 30-day cutoff, search by recipient name, sort by not started, and that counts ignore the active tab.

## 2. List body

- [x] 2.1 In `invitations/+page.svelte` replace chips + card grid with Behind/All/Done tabs (counts), kind `Select`, "Sent within" `Select`, and search. Verify: `npm run check` passes.
- [x] 2.2 Render the table (title + "Send N of M", kind, Mandatory marker, sent, invited, dotfill bar + started, not started, reminders); row links to `?batch=`; sortable headers as buttons with `aria-sort`. Verify: `npm run check`; user confirms rows open the batch and sorting toggles.
- [x] 2.3 Add 25-per-page slice with "1-25 of N" and prev/next; reset page on tab/filter/search/sort change. Verify: user confirms page resets on search and is kept after opening a batch and returning.
- [x] 2.4 Empty states: "No invitations yet..." and "Nothing matches." with Clear filters. Verify: user confirms Clear filters restores defaults.
- [x] 2.5 Delete `BatchCard.svelte`. Verify: `npm run check` passes with no references left.

## 3. Batch detail

- [x] 3.1 Reorder `BatchView.svelte`: header, tiles, recipients, then email preview + reminders inside a closed `<details>`. Verify: `npm run check`.
- [x] 3.2 Recipients: status tabs with counts, search by name/ID, 25 per page; clicking a row sets the preview person and opens the `<details>`. Verify: user confirms Not started filter and that clicking a row shows "Dear <name>".

## 4. Wrap-up

- [x] 4.1 Run `npm run check` and the training selfcheck; ask the user to test the page with a large dataset.
