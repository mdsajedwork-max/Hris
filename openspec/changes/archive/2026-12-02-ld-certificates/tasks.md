## 1. Data

- [x] 1.1 Add `certificateIssue` and `certificateDesign` to trainings, and `certificateDesign` to categories. Update the draft, `fromDraft` and the seed (`t-1` automatic, `t-2` review). Bump the key to `ld-training-v6`. Verify with `npm run check`.
- [x] 1.2 Add `certificates/types.ts` and `certificates/rules.ts`: the number format, `certCode`, `verifyCertificate`, `syncCertificates` and `designFor`. Extend the self-check:
  - automatic issues and review mode goes to pending;
  - no duplicates on a second sync;
  - only completed enrollments get a certificate;
  - the code is stable and "Altered" is detected;
  - reissue makes the old number verify as "Replaced";
  - the training's design overrides the category's.

  Verify the self-check prints `ok`.
- [x] 1.3 Add `certificates/store.svelte.ts` (`ld-certificates-v1`; `ensure`, `release`, `releaseAll`, `reject`, `revoke`, `reissue`, `verify`, `download`, and the event log). Call `ensure` from the L&D layout and after "Simulate a week". Verify with the store check script and `npm run check`.

## 2. Course step

- [x] 2.1 Add the issue-mode radio ("Issue automatically" / "Issue after review") to `CourseDetails`, shown only when the training gives a certificate. Verify with `npm run check`.

## 3. Page

- [x] 3.1 Add `CertificateArt.svelte` with the Classic, Modern and Minimal designs at a fixed A4-landscape size, scalable for previews. Verify with `npm run check`.
- [x] 3.2 Add `routes/learning-development/certificates/+page.svelte`: hero figures, the amber attention panel, the tab chips in the address, and the `?cert=` view. Verify with `npm run check`.
- [x] 3.3 Add `PendingTab` (preview, release, reject with a reason in a `Modal`, release all) and `IssuedTab` (search, status/type/date filters, table). Verify with `npm run check`.
- [x] 3.4 Add `CertificateView` (preview, details, history, revoke with a reason, reissue, download). Verify with `npm run check`.
- [x] 3.5 Add `ReportsTab` (counters, the issued-per-month columns, the activity log with an event filter), `TemplatesTab` (design previews, category defaults, training overrides) and `VerifyTab` (lookup and result card). Verify with `npm run check`.
- [x] 3.6 Add the print route `certificates/print?id=` (full-size art, A4 landscape print CSS, records the download, auto print). Verify with `npm run check`.

## 4. Wrap-up

- [x] 4.1 Run `npm run check` (0 errors) and the self-check (`ok`), then ask the user to test:
  - the queue: release, reject and release all;
  - the register filters;
  - revoke and reissue;
  - verify a number, an old number and a code;
  - download (print);
  - templates: a category default and a course override;
  - "Simulate a week" adding new certificates.
