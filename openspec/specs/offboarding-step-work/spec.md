# offboarding-step-work Specification

## Purpose
Defines the concrete work items and data each department captures at every SOP step, so the Super Admin can perform any department's work for a separation case without gaps.

## Requirements

### Requirement: Step 1 Separation Notice work
Step 1 SHALL capture: notice document received date, forwarded-by (Dept Head or Sales Admin), requested LWD, and route-specific items (Sales: Unit Director and Sales Head signatures; Termination/Dismissal/Discharge: management order reference; Death: date of death and reporting supervisor).

#### Scenario: Sales notice without signatures
- **WHEN** a Sales-route case has no Sales Head signature recorded
- **THEN** Step 1 cannot be completed

### Requirement: Step 2 HR Acceptance and Notice Decision work
Step 2 SHALL capture: acceptance letter issued (date), confirmed LWD, notice period required vs served days, notice decision, and clearance form variant issued (Corporate, Factory, Sales). Notice decision SHALL be one of: Served in full, Shortfall deducted pro-rata (voluntary exits), Waived, or Paid in lieu by company (involuntary exits). If the confirmed LWD falls on a holiday/off day, the system SHALL warn that attendance is required on the previous working day (6.3.2).

#### Scenario: Notice shortfall deducted
- **WHEN** required notice is 60 days, served is 45 and decision is "Shortfall deducted"
- **THEN** a notice shortage deduction of 15 days' pay is carried to the top sheet

#### Scenario: Company-paid notice on termination
- **WHEN** a Termination case selects "Paid in lieu by company"
- **THEN** a notice pay earning is carried to the top sheet instead of a deduction

### Requirement: Step 3 Handover and Exit Interview work
Step 3 SHALL capture the handover-takeover form (taken-over-by, items handed over, sign-off) where required, and the exit interview (medium: face-to-face, online, phone; date; conducted by; responses). Both SHALL be marked skipped for Death cases.

#### Scenario: Exit interview recorded
- **WHEN** the exit interview form is submitted with medium and date
- **THEN** the exit interview item is marked done with the conducted-by name

### Requirement: Step 4 Departmental clearance work
Step 4 SHALL list one clearance per applicable department, each with status (Pending, Action Required, Cleared), SLA, checklist, amount fields and remarks:
- Supervisor/Dept Head: handover confirmed (7.1)
- Admin: ID card, laptop/desktop/printer/scanner, official car/motorcycle, SIM returned (7.2); Admin handover checklist
- Store: fixed assets allocated checked (7.3)
- Canteen: due amount (7.4)
- AEFPS: purchase ledger due amount (7.5)
- IT: email and login IDs disabled, gadgets inspected, damage value (7.7)
- Finance & Accounts: loan, advance, TA/DA and other dues (7.9)
- Others (if applicable): named department and remarks (7.6)
- Sales route only: RSM/ASM clearance, distributor clearance letters, Sales Admin verification
A clearance with a non-zero due or damage SHALL require a resolution (deduct from settlement or settled in cash with receipt reference) before it can be Cleared.

#### Scenario: IT damage deducted
- **WHEN** IT records damage value 2,000 and chooses "Deduct from settlement"
- **THEN** IT is Cleared and 2,000 appears as the IT damage deduction on the top sheet

#### Scenario: Cash settlement needs receipt
- **WHEN** Canteen dues are resolved as "Settled in cash" without a receipt reference
- **THEN** Canteen cannot be marked Cleared

#### Scenario: Corporate route excludes sales clearances
- **WHEN** the route is Corporate
- **THEN** RSM/ASM, distributor and Sales Admin clearances are not listed

### Requirement: Step 5 Top Sheet work
Step 5 SHALL be owned by HR and SHALL compute the top sheet from case data: earnings (salary to LWD, leave encashment, gratuity, WPPF, bonus, incentive, allowances, company-paid notice) and deductions (notice shortage, canteen, AEFPS, IT damage, loan/advance, tax, other), with net payable = total earnings − total deductions. HR SHALL confirm an employment-information cross-check (7.8) before submitting to Billing. Manual adjustments SHALL require a remark.

#### Scenario: Deductions flow in automatically
- **WHEN** Step 4 completes with Canteen 1,450 and IT 2,000 deducted
- **THEN** the top sheet shows those deductions and a recomputed net payable

#### Scenario: Negative net payable
- **WHEN** total deductions exceed total earnings
- **THEN** the top sheet shows the amount recoverable from the employee and flags it

### Requirement: Step 6 Billing work
Step 6 SHALL capture billing formalities completed (file compiled, bill number) and forward to IAC, or return to HR with a query.

#### Scenario: Forward to IAC
- **WHEN** Billing records a bill number and forwards
- **THEN** Step 6 completes and Step 7 starts

### Requirement: Step 7 IAC Audit work
Step 7 SHALL capture IAC reviewer vetting remarks and Head of IAC acknowledgement; on acknowledgement the file proceeds to Step 8.

#### Scenario: Head of IAC acknowledges
- **WHEN** vetting remarks and Head of IAC acknowledgement are recorded
- **THEN** Step 7 completes

### Requirement: Step 8 Approvals work
Step 8 SHALL record, in order, Head HR acknowledgement, Head of F&A/CFO acknowledgement (7.10), and GCPO payment instruction (7.13), each with name, date and remarks. Any approver SHALL be able to return the file to HR.

#### Scenario: GCPO before CFO
- **WHEN** CFO acknowledgement is not recorded
- **THEN** the GCPO instruction action is disabled

### Requirement: Step 9 Payment work
Step 9 SHALL capture payment mode (cheque or online), payee (employee, or nominee/legal heir for Death), cheque/transaction reference, amount (must equal approved net payable), and date. For a negative net payable it SHALL capture recovery receipt instead.

#### Scenario: Amount mismatch
- **WHEN** the entered paid amount differs from the approved net payable
- **THEN** payment cannot be confirmed

### Requirement: Settlement voucher signatories
The settlement voucher SHALL show signatory stamps for Prepared by (HR), Billing, Audited (IAC), Head HR, CFO and GCPO, each stamped only when the corresponding action is recorded.

#### Scenario: Partially approved voucher
- **WHEN** IAC has acknowledged but CFO has not
- **THEN** HR, Billing and IAC stamps show as signed and CFO and GCPO show as pending
