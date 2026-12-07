# ld-certificates Specification

## Purpose
Issues, records and verifies training certificates (FDD-02 §4.5 FR-5.1 to FR-5.4, Workflow 5.1 step 6, §6 tamper-evident results), in the same desk style as the offboarding module.

## Requirements

### Requirement: Issue mode per training
A training that gives a certificate (e-learning with "Certificate required", or a live training marked Certified) SHALL have an issue mode: "Issue automatically" or "Issue after review". The default SHALL be "Issue after review". The choice SHALL appear in the Course step only when the training gives a certificate.

#### Scenario: Choice follows the flag
- **WHEN** the user turns on "Certificate required"
- **THEN** the issue-mode choice appears, set to "Issue after review"

### Requirement: Certificates from completions
Every completed enrollment on a training that gives a certificate SHALL have exactly one certificate:
- issued, dated at the completion, when the mode is automatic;
- pending when the mode is after review.

A certificate SHALL record:
- a unique number `CERT-YYYY-NNNNN`;
- the learner, the training, the type (E-learning or Live training) and the design;
- the issue date;
- a verification code (8 characters) derived from the number, learner, training and issue date.

Enrollments that are not completed SHALL NOT have a certificate.

#### Scenario: Automatic
- **WHEN** a learner completes an automatic-mode course
- **THEN** an Issued certificate appears in the register with a new number

#### Scenario: After review
- **WHEN** a learner completes a review-mode course
- **THEN** a Pending certificate appears in the queue and nothing is issued yet

#### Scenario: No duplicates
- **WHEN** the page is reloaded or more weeks are simulated
- **THEN** no enrollment gets a second certificate

### Requirement: Pending queue
The Pending tab SHALL list pending certificates with learner, training, completion date and best final score. It SHALL offer Preview, Release (it becomes Issued, dated now) and Reject (with a required reason; it leaves the queue as Rejected). Release all SHALL release every listed certificate after a confirmation.

#### Scenario: Release
- **WHEN** the user releases a pending certificate
- **THEN** it is Issued, dated now, and the activity log records "Released"

#### Scenario: Reject needs a reason
- **WHEN** the user rejects without a reason
- **THEN** the rejection is not saved

### Requirement: Issued register
The Issued tab SHALL list issued and revoked certificates. It SHALL search by certificate number or learner name or ID, and filter by status (Issued, Revoked), type (E-learning, Live training) and an issue-date range; the filters combine. Opening a certificate SHALL show its preview, its details, its history, and the actions allowed for its status.

#### Scenario: Search by number
- **WHEN** the user types "CERT-2026-00007"
- **THEN** only that certificate is listed

### Requirement: Lifecycle and activity log
The system SHALL support these actions, each written to an activity log with the event, certificate number, learner, actor and time:
- **Revoke** an issued certificate (reason required).
- **Reissue** a revoked or issued certificate. It gets a new number, issue date and code; the old number is kept as replaced.
- **Verify** (from the Verify tab).
- **Download** (from the certificate).

Automatic issue, release and reject SHALL also be logged.

#### Scenario: Revoke
- **WHEN** the user revokes a certificate with the reason "Issued in error"
- **THEN** its status is Revoked and the log shows "Revoked · Issued in error"

#### Scenario: Reissue
- **WHEN** the user reissues CERT-2026-00007
- **THEN** it gets a new number, and verifying CERT-2026-00007 reports "Replaced by" the new number

### Requirement: Reports
The Reports tab SHALL show counters (issued, pending, revoked, reissued, verified, downloaded), certificates issued per month for the last 6 months, and the activity log newest first, filterable by event type.

#### Scenario: Counters follow actions
- **WHEN** a certificate is downloaded twice
- **THEN** the downloaded counter rises by 2

### Requirement: Template designs
There SHALL be three built-in designs: Classic, Modern and Minimal. Each category SHALL have a default design (Classic unless changed). Each training MAY override it with a design; otherwise it uses its category's. The Templates tab SHALL preview each design and let the user set the category defaults and the training overrides. A certificate SHALL record the design used when it was issued.

#### Scenario: Course overrides category
- **WHEN** the category default is Modern and a course is set to Minimal
- **THEN** new certificates for that course use Minimal

### Requirement: Verification
The Verify tab SHALL accept a certificate number or a verification code and report one of:
- **Valid**: issued to the learner for the training on the date;
- **Revoked**, with the date and reason;
- **Replaced by** a newer number;
- **Altered**: the stored details no longer produce the code;
- **Not found**.

Each check of an existing certificate SHALL be logged as Verified.

#### Scenario: Altered record
- **WHEN** a certificate's stored learner no longer matches its code
- **THEN** verification reports "Altered" instead of "Valid"

### Requirement: Printable certificate
Download SHALL open a print-ready landscape certificate showing:
- the design;
- the learner's name, the training title and the hours;
- the issue date;
- the trainer's name;
- the number and the verification code.

It SHALL record a Downloaded event and open the browser's print dialog. A revoked certificate SHALL print with a "Revoked" watermark.

#### Scenario: Download
- **WHEN** the user presses Download on an issued certificate
- **THEN** the certificate opens ready to print and the log records "Downloaded"
