## Context

- Trainings: e-learning has `flags.certificate`, live training has `certified`. Categories have no design yet.
- Completions come from `progressStore` (`ld-progress-v1`): a record has `status` `'completed'` and a `completedAt` date, and "Simulate a week" produces new ones. The store is persisted next to `trainingStore` (`ld-training-v5`).
- Offboarding desk style, as used by the other L&D pages: `PageHero`, then the joined grid (`-mt-12 … lg:grid-cols-[320px_1fr]`) with an `AmberPanel` plus `AttentionItem`, chip tabs, `CellGrid` figures, tables and `Modal`.

Requirements are in `specs/ld-certificates/spec.md`.

## Goals / Non-Goals

**Goals:**
- Certificates derived from completions, with no duplicates, and every action logged.
- Pure rules (number, code, verification, sync) covered by the self-check.

**Non-Goals:**
- A learner view, a template editor, and real PDF generation.

## Decisions

1. **Training fields.** `certificateIssue: 'auto' | 'review'` (default `'review'`) and `certificateDesign?: DesignId` on both kinds; `certificateDesign: DesignId` on `Category` (default `'classic'`). These go through the draft and `fromDraft`. The training storage key moves to `ld-training-v6`, which reloads the seed. In the seed, `t-1` (Code of Conduct) is automatic, so the register has data. `t-2` (Excel, now certificate-required, with a window that started 20 days ago) uses review, so the queue has data.

2. **Certificate model** (`certificates/types.ts`):
   ```
   Certificate { id, number, trainingId, employeeId, kind, design, status: 'pending'|'issued'|'revoked'|'rejected',
                 completedAt, issuedAt?, code?, replaced: string[] /* earlier numbers */, reason? }
   CertEvent   { id, at, by, type: 'issued'|'released'|'rejected'|'revoked'|'reissued'|'verified'|'downloaded',
                 certificateId, number, note? }
   ```
   It is stored in `ld-certificates-v1` as `{ certs, events, seq }`. `seq` is the running number for `CERT-YYYY-NNNNN`.

3. **Code.** `code = hash(number|employeeId|trainingId|issuedAt)` as 8 uppercase hexadecimal characters, using the same FNV-style `hash` as the progress simulator.
   - Verification recomputes the code from the stored fields. A mismatch means **Altered**.
   - Lookup is by `number`, by any number in `replaced` (giving "Replaced by"), or by `code`.

4. **Sync** (pure `syncCertificates(trainings, records, certs, seq, at)`): for each completed enrollment on a certificate training without a certificate, it creates one. Automatic mode creates it Issued, with `issuedAt` = `completedAt`, a code and an "issued" event. Review mode creates it Pending. The store calls sync in `ensure()`, which the L&D layout and the page call, and also after "Simulate a week" (the progress store calls a hook).
   *Alternative:* create certificates inside the progress simulator. Rejected because it would couple progress to certificates.

5. **Store** (`certificates/store.svelte.ts`): `ensure`, `release(id)`, `releaseAll(ids)`, `reject(id, reason)`, `revoke(id, reason)`, `reissue(id)`, `verify(query)` (returns a result and logs it), `download(id)` (logs it), and `designFor(training)` (the training override, else the category default).

6. **Page.** `routes/learning-development/certificates/+page.svelte` in the desk style:
   - **Hero:** five figures.
   - **Amber panel:** pending waiting and the oldest wait, with links to the queue.
   - **Chip tabs**, with the tab and `?cert=` kept in the address.
   - **Components** in `components/learning-development/certificates/`: `PendingTab`, `IssuedTab`, `CertificateView` (preview, details, history, actions), `ReportsTab` (counters `CellGrid`, a month `Columns` chart reused from the overview, and the log), `TemplatesTab` (three design previews, category defaults, training overrides), `VerifyTab`, and `CertificateArt.svelte` (renders one certificate in a design, scaled for previews).
   - **Reason prompts** (reject, revoke) use the shared `Modal`.

7. **Designs.** These are pure components with no images:
   - **Classic:** a double border, serif headline, gold seal.
   - **Modern:** a primary-colour side band, sans serif, the dot-matrix corner.
   - **Minimal:** thin lines and lots of white space.

   All use a fixed 1123×794 layout (A4 landscape at 96 dpi), scaled with CSS `transform` in previews.

8. **Print route.** `routes/learning-development/certificates/print/+page.svelte?id=` renders `CertificateArt` at full size with `@page { size: A4 landscape; margin: 0 }`. It hides the app chrome with a print stylesheet, records the download on mount, then calls `window.print()`. The certificate view opens it in a new tab.

## Risks / Trade-offs

- [The training storage key bump resets saved mock data] → The same approach as earlier L&D changes.
- [The verification code is a hash, not a signature] → It shows tampering inside this app only, which is enough for the mock. Real signing needs a backend.
- [The print route sits inside the app layout] → A print stylesheet hides the sidebar and header. The page has no other UI.
