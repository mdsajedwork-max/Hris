## Why

FDD-02 §4.5 (FR-5.1 to FR-5.4), Workflow 5.1 step 6 and the §6 "tamper-evident" requirement define how certificates are issued, recorded and checked. Trainings already carry "Certificate required" (e-learning) and "Certified" (live), and completions already exist (simulated progress), but no certificate is ever produced. The "Certificates" sub-menu is a placeholder.

## What Changes

- **Issue mode per training** (FR-5.1). When a training gives a certificate, the Course step asks: **Issue automatically** or **Issue after review**. The default is "after review".
- **Certificate records.** Every completed enrollment on a certificate training gets a certificate:
  - automatic mode: **Issued** at completion;
  - review mode: **Pending**.

  Each certificate has a number (`CERT-YYYY-NNNNN`) and a short verification code derived from its details.
- **Certificates page** (`/learning-development/certificates`) in the offboarding desk style:
  - `PageHero` figures: issued, pending, revoked, verified, downloads;
  - an amber "Needs attention" panel: pending waiting, the oldest wait;
  - chip tabs **Pending · Issued · Reports · Templates · Verify**.
- **Pending** (FR-5.1): the queue (learner, training, completed, final score), with Preview, **Release**, **Reject** (reason required) and **Release all**.
- **Issued register** (FR-5.2): search by number or learner; filters for status (Issued, Revoked), type (E-learning, Live training) and an issue-date range. Opening one shows the certificate preview, **Download** (print to PDF), **Revoke** (reason), **Reissue** (new number; the old number then verifies as "Replaced"), and its history.
- **Reports** (FR-5.3): counters for issued, pending, revoked, reissued, verified and downloaded; issued per month; and the full activity log (event, certificate, learner, by, when), filterable by event.
- **Templates** (FR-5.4): three built-in designs (**Classic, Modern, Minimal**) with previews. Each category has a default design, and each training can override it ("Use category default" or a design).
- **Verify** (§6): enter a certificate number or code. The result is "Valid", "Revoked", "Replaced by …", "Altered" (when the details no longer match the code) or "Not found". Each check is recorded as a *verified* event.
- **Downloads** open a print-ready certificate page and record a *downloaded* event.

### Assumptions (recommended defaults, accepted by proceeding)
- Per-training issue mode, defaulting to after review; three built-in designs rather than a template editor; the training's choice overrides the category's; download is the browser's print to PDF; L&D Admin and Trainer only.

### Non-goals
- The learner's own certificate page (FR-9.8, portal), a custom template designer or upload, digital signatures or QR codes, emailing certificates, and certificate expiry or renewal.

## Capabilities

### New Capabilities
- `ld-certificates`: per-training issue mode; certificate records with number and verification code; the pending queue; the issued register; the lifecycle (issue, release, reject, revoke, reissue, verify, download) with an activity log; reports; template designs by category or training; verification; and the printable certificate.

### Modified Capabilities
_None in `openspec/specs/`._ It adds an issue-mode field to the in-flight Course step (`ld-create-plan-training` / `ld-training-roadmap`).

## Impact

- `src/lib/data/learning-development/training/` (`certificateIssue` and `certificateDesign` on trainings; category `certificateDesign`; storage key bump).
- New `src/lib/data/learning-development/certificates/` (types, pure rules: number, code, verify, sync from completions; store).
- `CourseDetails.svelte` (the issue-mode choice).
- New routes `src/routes/learning-development/certificates/` (page and `print/`) and components under `src/lib/components/learning-development/certificates/`.
- No new dependencies.
