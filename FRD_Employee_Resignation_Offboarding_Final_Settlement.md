NeosCoder Limited | FRD - Employee Resignation, Offboarding & Final SettlementNC/FRD/HR/OFB/001 | v1.0 Draft 

### **Akij Venture Group** 

# **Functional Requirement Document (FRD) Employee Resignation, Offboarding & Final Settlement** 

Process Flow, Business Rules and System Requirements 

## **1. Document Control** 

|**Document Title**|FRD - Employee Resignation, Offboarding & Final Settlement|
|---|---|
|**Document Ref. No.**|NC/FRD/HR/OFB/001 (proposed)|
|**Version / Status**|1.0 - Draft for Approval|
|**Issue Date**|01-Oct-2026|
|**Prepared By**|Nafisa Anjum, Senior Executive, NeosCoder Limited|
|**Business Owner**|HR & Admin, Akij Venture Group (with Finance & Accounts, IAC)|
|**Basis Documents**|SOP/AVG/HR/24/005/v1-595 Employee Final Settlement (Issue 20-Mar-24, approved<br>30-Jul-24); Employee Clearance Form (Corporate); Master Data of FP 2026<br>(InactiveEmployee master, Top Sheet)|
|**Classification**|Confidential|



#### **Revision History** 

|**Version**|**Date**|**Details of Revision**|**Author**|
|---|---|---|---|
|1.0|01-Oct-2026|Initial draft: To-Be process flow and functional requirements|Nafisa Anjum|



## **2. Purpose and Scope** 

Digitise and standardise the employee exit lifecycle - from resignation submission through clearance, final settlement calculation, multi-level approval, payment and file archival - replacing paper clearance forms and the Excel Top Sheet with a controlled, auditable workflow. 

#### **2.1 In Scope** 

- Exit types: resignation, retirement, dismissal, discharge, termination, death (SOP cl. 1) 

- Employee categories: Corporate, Factory, Sales force (SOP cl. 6.1.3, 9.1-9.3) 

- Notice period, exit interview, handover-takeover, departmental clearance, asset return, access revocation 

- Final settlement Top Sheet calculation, deductions, approvals, payment (cheque/online) and archive 

- SLA tracking, escalation, reporting and audit trail 

#### **2.2 Out of Scope** 

- Routine monthly payroll processing and statutory tax filing 

- Recruitment, onboarding and transfer/promotion workflows 

- Legal litigation handling for disputed terminations (only a Legal clearance gate is in scope) 

#### **2.3 Abbreviations** 

|**Term**|**Meaning**|**Term**|**Meaning**|
|---|---|---|---|
|AVG|Akij Venture Group|IAC / IACD|Internal Audit and Compliance|
|GCPO|Group Chief People Office|AEFPS|Akij Employees Fair Price Shop|
|F&A|Finance & Accounts|WPPF|Workers' Profit Participation Fund|
|LWD|Last Working Day|WD|Working Day|
|TA/DA|Travel / Daily Allowance|PF|Provident Fund|
|TSM / RSM /<br>ASM|Territory / Regional / Area Sales<br>Manager|SO|Sales Officer|



CONFIDENTIAL - Internal use only | Page 1 of 10 

NeosCoder Limited | FRD - Employee Resignation, Offboarding & Final SettlementNC/FRD/HR/OFB/001 | v1.0 Draft 

## **3. As-Is Summary and Gaps** 

The current process is paper-based: HR issues a clearance form, each department signs manually, and HR computes the settlement on an Excel Top Sheet that looks up employee data from a 29,930-row InactiveEmployee master. Gaps found in the supplied documents and the To-Be treatment: 

|**#**|**Observation**|**Source**|**To-Be Treatment**|
|---|---|---|---|
|G1|SOP review date (19-Mar-25) has lapsed; v1 is<br>still the only issue.|SOP header|Version-controlled SOP linkage;<br>review reminder (FR-RPT-05)|
|G2|SOP cl. 3.2 points to 'clause 7.5' for the timeline;<br>the timeline is in cl. 6.6 (7.5 is AEFPS).|SOP cl. 3.2|Correct in SOP v2; FRD uses cl.<br>6.6|
|G3|Notice period length is not defined (cl. 6.3.1); the<br>form captures only Yes/No.|SOP 6.3, form|Configurable notice rules (FR-<br>NTC-01)|
|G4|Handwritten Finance/CFO note on the approved<br>SOP adds (1) withdrawal of any directorship<br>before issuing clearance and (2) Legal Dept.<br>clearance. Neither is in the SOP body or the<br>clearance form.|SOP p.7|Mandatory gates (FR-CLR-02)|
|G5|Form has no Legal row and no Head of HR row,<br>although SOP 6.1.6 routes the file to Head of HR.|Clearance form|Added rows (FR-CLR-01, FR-<br>APR-01)|
|G6|Appendices 9.2-9.7 (Factory/Sales clearance,<br>exit interview, handover-takeover, admin<br>checklist) were not supplied.|SOP cl. 9|Fields assumed; validate with<br>HR (Open Issue O-2)|
|G7|Top Sheet date uses TODAY() so the printed<br>date changes on every reopen; no versioning,<br>locking or lock on formulas; LWD and amounts<br>keyed manually; label typo 'Jab Station'.|Top Sheet|Frozen, versioned calculation<br>(FR-SET-07)|
|G8|Master holds bank account numbers and<br>contacts for all inactive staff. Data quality: Last<br>Work blank in 13,798 rows; Employee Code<br>blank in 61 and duplicated in 105; Joining Date<br>blank in 467; bank details blank in 1,656; Job<br>Type blank in 334.|InactiveEmployee sheet|Masking, RBAC, cleansing rules<br>(FR-SEC, Section 9)|
|G9|Sequential SOP steps after LWD (F&A 4 + HR 5<br>+ IAC 3 + Accounts 3) = 15 WD, with no SLA<br>tracking or escalation.|SOP cl. 6.6.2|SLA engine and escalation (FR-<br>NTF)|
|G10|Notice shortfall is deducted 'pro-rata' (cl. 6.3.3)<br>but the Top Sheet has no defined formula;<br>deductions are free text.|SOP 6.3.3|CR-08; structured deduction<br>heads|



CONFIDENTIAL - Internal use only | Page 2 of 10 

NeosCoder Limited | FRD - Employee Resignation, Offboarding & Final Settlement | NC/FRD/HR/OFB/001 | v1.0 Draft 

## **4. Process Flow (To-Be)** 



<!-- Start of picture text -->
Employee Resignation, Offboarding & Final Settlement - Swimlane Process Flow (To-Be)<br>+ suomismi vesgna 5. Handover& submit<br>notice peroa)<br>Employes) resignation slearance form<br>SupervisorDept Head / bala ial 62. supervisorHod<br>SUA3 cleorance& handover<br>Wo Gales)<br>m 2.issueaccepclearanceresignation: form 4 (mandatory)aabat interview ns settlemenome t op sheet° vearchiveClose casefile<br>Clearing Depts 6. Para clearances<br>(Admin, Store, + director withdrawal<br>Canteen, AEFPS,<br>TT, Legal)<br>‘in2 AEFS 12 WO<br>Finance, & 7.(salary,FA duesloan, clearanceTA/DA) 11, (chequebisburse/  paymentonline)<br>‘Accounts suxawo siA3"o<br>9. 1AC vetting: Head of<br>tac IE acknowiedges<br>cro / 10-Head HR CFO<br>Management ack CPO instructs<br>\WO = working days after last working day (per SOP cl 66), lue = ination; Amber = clearance; Green = settlement & payment, Dashed = dependency<br><!-- End of picture text -->

_SLAs follow SOP cl. 6.6 and run from the last working day unless stated. Admin (2 WD), AEFPS (1 WD) and IT (1 WD) clear in parallel inside the F&A window, so the post-LWD critical path is about 15 WD (derived, not stated in the SOP)._ 

CONFIDENTIAL - Internal use only | Page 3 of 10 

NeosCoder Limited | FRD - Employee Resignation, Offboarding & Final SettlementNC/FRD/HR/OFB/001 | v1.0 Draft 

#### **4.1 Stage Description** 

|**Step**|**Actor**|**Activity**|**SLA**|**Output**|
|---|---|---|---|---|
|1|Employee|Submits resignation with requested LWD and<br>reason|-|Resignation request|
|2|Dept Head / Sales<br>Admin|Forwards original to HR. Sales: supervisor to Sales<br>Admin (Unit Director & Sales Head signatures) then<br>HR|3 WD (Sales 4<br>WD)|Original received|
|3|HR|Accepts resignation; issues acceptance letter and<br>clearance form (with handover-takeover for<br>Management and TSM+)|2 WD|Acceptance letter,<br>clearance form|
|4|HR|Conducts exit interview (face-to-face, online or<br>phone); form mandatory|Before step 8|Exit interview record|
|5|Employee|Completes handover; signs and submits clearance<br>form to HR/Admin (Sales: to RSM/ASM)|Last 3 WD of<br>employee|Submitted<br>clearance form|
|6|Supervisor, HoD,<br>Admin, Store,<br>Canteen, AEFPS,<br>IT, Legal, Sales<br>Admin|Parallel clearance: assets, fixed assets, canteen<br>dues, purchase ledger, access revocation and<br>damage value, legal, director withdrawal, distributor<br>clearance (Sales)|Admin 2,<br>AEFPS 1, IT 1,<br>Sales Admin 3<br>WD|Released<br>clearances with<br>dues|
|7|Finance &<br>Accounts|States balance payable and dues (Salary,<br>Advance, Loan, TA/DA, Others) and deductions|4 WD|F&A clearance|
|8|HR|Cross-checks documents (7.8); prepares Top<br>Sheet; sends to billing section|5 WD|Final settlement<br>Top Sheet|
|9|Billing / IAC / Head<br>of IAC|IAC reviews final payment; Head of IAC<br>acknowledges and routes to Head of HR and Head<br>of F&A|3 WD|Vetted file|
|10|Head of HR, Head<br>of F&A/CFO,<br>GCPO|Acknowledge clearance; GCPO gives payment<br>instruction|Per DoA|Payment instruction|
|11|Finance &<br>Accounts|Prepares cheque or online transfer and pays|3 WD|Payment reference|
|12|HR|Closes case; archives personal file|-|Archived file|



#### **4.2 Exception Paths** 

|**Scenario**|**Handling**|
|---|---|
|Death of employee|Supervisor notifies HR immediately; HR opens case; employee signature and exit interview<br>waived; nominee/legal-heir documents captured; payment to nominee (cl. 6.2)|
|Dismissal / discharge /<br>termination|HR-initiated with order reference; same clearance and settlement path; resignation steps 1-3<br>skipped|
|Notice shortfall|HR may accept earlier LWD; pro-rata notice amount deducted in Top Sheet (cl. 6.3.3)|
|LWD on holiday / off day|Employee must attend the previous working day (cl. 6.3.2)|
|Clearance with dues|Dues amount flows into Top Sheet deductions; release allowed only with amount and<br>comment|
|Clearance rejected /<br>overdue|Task returned to employee; SLA breach escalated up the chain (FR-NTF-02)|
|Net amount negative|Case marked 'Recoverable'; F&A raises recovery; Head of HR and GCPO approve write-off<br>or follow-up|



## **5. Roles and Access** 

|**Role**|**Key Permissions**|**Data Visibility**|
|---|---|---|
|Employee|Submit/withdraw resignation, upload handover, sign<br>clearance, view own status|Own case only|
|Supervisor / Dept Head|Forward resignation, clear and sign, handover<br>acknowledgement|Own team cases|



CONFIDENTIAL - Internal use only | Page 4 of 10 

NeosCoder Limited | FRD - Employee Resignation, Offboarding & Final SettlementNC/FRD/HR/OFB/001 | v1.0 Draft 

|**Role**|**Key Permissions**|**Data Visibility**|
|---|---|---|
|HR (Executive, Sr Manager,<br>Head)|Accept, exit interview, prepare Top Sheet, override with<br>approval, archive|All cases; bank data<br>masked|
|Admin, Store, Canteen,<br>AEFPS, IT, Legal|Release or hold own clearance, record dues, asset status|Own clearance task|
|Sales Admin, RSM/ASM|Verify distributor clearance, route Sales cases|Sales cases|
|Finance & Accounts, Head<br>F&A/CFO|State dues, acknowledge, disburse payment|Settlement and bank<br>details (unmasked on<br>payment only)|
|IAC, Head of IAC|Review/vet final payment, return with comments|Settlement files|
|GCPO|Payment instruction; escalation recipient|Dashboard and<br>approvals|
|System Admin|Configure rules, workflows, DoA, templates|No access to case<br>content|



## **6. Functional Requirements** 

_Priority: M = Must, S = Should, C = Could. Source = SOP clause, form, Top Sheet, or [A] where assumed and subject to confirmation._ 

#### **6.1 Resignation and Acceptance (RES)** 

|**ID**|**Requirement (the system shall...)**|**Pri**|**Source**|
|---|---|---|---|
|FR-RES-01|Let an employee (or HR on their behalf) submit a resignation with<br>resignation date, requested LWD, reason and signed letter attachment.|M|SOP 6.1.1|
|FR-RES-02|Auto-populate read-only employee data from the employee master:<br>name, designation, department, unit, enroll, employee code, job station,<br>mobile, email, job type, joining date.|M|Form header|
|FR-RES-03|Route to Department Head; record HR receipt of the original with<br>timestamp. For Sales, route via supervisor, Sales Admin (Unit Director<br>and Sales Head signatures) to HR.|M|6.1.1, 6.1.3, 6.6.1|
|FR-RES-04|Let HR accept, hold or reject with reason; on acceptance auto-generate<br>the acceptance letter and clearance form and send to employee and<br>department head.|M|6.1.2|
|FR-RES-05|Select the clearance form variant (Corporate, Factory, Sales) by<br>employee category; require the handover-takeover form for Management<br>and TSM and above.|M|6.1.2, 9.1-9.3, 9.6|
|FR-RES-06|Allow withdrawal of resignation before acceptance; after acceptance only<br>by HR with Head of HR approval; log all changes.|S|[A]|
|FR-RES-07|Prevent more than one active separation case per employee.|M|[A]|



#### **6.2 Notice Period (NTC)** 

|**ID**|**Requirement (the system shall...)**|**Pri**|**Source**|
|---|---|---|---|
|FR-NTC-01|Hold notice rules by job type and grade (Permanent, Probationary,<br>Contractual, Apprentice, TemporaryCasual, TemporaryRegular) as<br>configurable days.|M|6.3.1; SOP silent on<br>days|
|FR-NTC-02|Calculate required notice, notice served and shortfall days from<br>resignation date and approved LWD.|M|6.3.3|
|FR-NTC-03|Use the holiday calendar to require attendance on the previous working<br>day when LWD is a holiday or off day.|M|6.3.2|
|FR-NTC-04|Post a pro-rata notice-shortfall deduction to the Top Sheet when HR<br>accepts an earlier LWD (CR-08).|M|6.3.3|
|FR-NTC-05|Flag attendance gaps up to LWD for HR review.|S|6.3.2|



CONFIDENTIAL - Internal use only | Page 5 of 10 

NeosCoder Limited | FRD - Employee Resignation, Offboarding & Final SettlementNC/FRD/HR/OFB/001 | v1.0 Draft 

#### **6.3 Exit Interview (EXI)** 

|**ID**|**Requirement (the system shall...)**|**Pri**||**Source**|
|---|---|---|---|---|
|FR-EXI-01|Let HR schedule and record the exit interview mode (face-to-face, online,<br>phone).|M|6.1.4||
|FR-EXI-02|Use Corporate or Sales exit interview templates; block submission of the<br>Top Sheet to IAC until completed.|M|3.3, 9.|4, 9.5|
|FR-EXI-03|Restrict responses to HR; provide attrition-reason analytics by unit,<br>department and job type.|S|[A]||



#### **6.4 Clearance and Handover (CLR)** 

|**ID**|**Requirement (the system shall...)**|**Pri**|**Source**|
|---|---|---|---|
|FR-CLR-01|Generate a digital clearance form with the rows of the Corporate form:<br>Employee Supervisor, Head of Dept, Admin, Store, Canteen, AEFPS, IT,<br>HR, Finance & Accounts (Salary, Advance, Loan, TA/DA, Others Due),<br>Head of F&A/CFO, IAC, Head of IAC, GCPO. Each row holds comments,<br>receive date, release date and e-signature.|M|Clearance form|
|FR-CLR-02|Add mandatory Legal clearance and director-nomination withdrawal<br>check (declaration and evidence) before the clearance certificate is<br>issued.|M|SOP p.7 Finance note|
|FR-CLR-03|Create all clearance tasks in parallel on acceptance; each department<br>sees only its own tasks.|M|7.1-7.6|
|FR-CLR-04|Record status per task (Cleared, Cleared with dues, Rejected) with dues<br>amount; comment mandatory unless Cleared.|M|Form|
|FR-CLR-05|Admin: asset register return per item (laptop, desktop, scanner, monitor,<br>notepad, printer, official car, motorcycle, ID card) and asset clearance<br>form.|M|7.2, 9.7|
|FR-CLR-06|Store checks allocated fixed assets; Canteen records due/no-due<br>amount; AEFPS records purchase-ledger due/no-due (1 WD).|M|7.3-7.5, 6.6.2|
|FR-CLR-07|IT disables email and login ID after clearance, records gadget damage<br>with tentative damage value (flows to deductions), and confirms other<br>system access revoked (1 WD).|M|7.7|
|FR-CLR-08|Sales: SO to RSM require distributor clearance (scanned original<br>letterhead); RSM/ASM verify and forward to Sales Admin, who verifies<br>and signs (3 WD).|M|6.6.2|
|FR-CLR-09|Capture handover list (tasks, documents, credentials) with successor<br>acknowledgement e-signature.|M|6.1.2, 9.6|
|FR-CLR-10|Require HR to cross-check employment information and documents<br>against the clearance form before forwarding to F&A.|M|7.8|
|FR-CLR-11|Lock settlement calculation until all mandatory clearances are Released;<br>exceptions need Head of HR approval and reason.|M|[A]|
|FR-CLR-12|Export a printable clearance form PDF with document number and QR<br>code for verification.|S|[A]|



#### **6.5 Final Settlement Calculation (SET)** 

|**ID**|**Requirement (the system shall...)**|**Pri**|**Source**|
|---|---|---|---|
|FR-SET-01|Auto-generate the Top Sheet: name, designation, department, ID, enroll,<br>employment type, joining date, LWD, length of service, reason for end of<br>service, reference no. and date, mobile numbers, job station.|M|Top Sheet|
|FR-SET-02|Support payable heads: Salary (pro-rata), TA/DA, Provident Fund,<br>Gratuity, Mobile, Bonus, Incentive, WPPF, Allowance, Others Benefit.|M|Top Sheet, 7.9|
|FR-SET-03|Support deduction heads: Advance, Loan, Canteen, AEFPS, asset<br>damage, notice shortfall, Tax, Other. Manual lines require reason and<br>attachment.|M|7.7, 7.9, 6.3.3|
|FR-SET-04|Compute net payable, round to whole Taka, and print amount in figures<br>and words; negative net routes as Recoverable.|M|Top Sheet K39|



CONFIDENTIAL - Internal use only | Page 6 of 10 

NeosCoder Limited | FRD - Employee Resignation, Offboarding & Final SettlementNC/FRD/HR/OFB/001 | v1.0 Draft 

|**ID**|**Requirement (the system shall...)**|**Pri**|**Source**|
|---|---|---|---|
|FR-SET-05|Calculate length of service in years, months, days consistently with the<br>current Top Sheet (CR-07).|M|Top Sheet F14|
|FR-SET-06|Make Provident Fund and Gratuity eligibility and factors configurable by<br>job type and service years.|M|SOP silent; O-3|
|FR-SET-07|Stamp and freeze the calculation date (no volatile date); every<br>recalculation creates a new version with reason.|M|G7|
|FR-SET-08|Select payment type Online or Cheque; for Online pull bank name,<br>branch and account number from master, validate completeness and<br>show masked.|M|Top Sheet|
|FR-SET-09|Require F&A to state each due head (Salary, Advance, Loan, TA/DA,<br>Others) and any deduction.|M|7.9|
|FR-SET-10|Allow bulk upload of TA/DA and other dues via template with validation.|C|[A]|



#### **6.6 Approval and Payment (APR)** 

|**ID**|**Requirement (the system shall...)**|**Pri**|**Source**|
|---|---|---|---|
|FR-APR-01|Route in SOP order: HR prepares, Billing, IAC review, Head of IAC<br>acknowledges, Head of HR and Head of F&A/CFO, GCPO instruction,<br>F&A payment.|M|6.1.5-6.1.6, 6.4, 7.10-<br>7.13|
|FR-APR-02|Let each approver approve, return with comment, or reject; a return goes<br>back to HR with reason and SLA restart.|M|[A]|
|FR-APR-03|Maintain a configurable Delegation of Authority matrix with alternates for<br>absence.|M|SOP cl. 4|
|FR-APR-04|Print Top Sheet sign-off block (Prepared by - Executive HR, Reviewed -<br>Senior Manager HR, IAC) with configurable names.|M|Top Sheet|
|FR-APR-05|Let F&A record cheque number or online transaction ID, payment date<br>and amount; notify employee.|M|6.4|
|FR-APR-06|On payment, close the case and set employee status to Inactive with<br>LWD in the master.|M|6.5|



#### **6.7 Special Exits (SPX) and Archive (ARC)** 

|**ID**|**Requirement (the system shall...)**|**Pri**||**Source**|
|---|---|---|---|---|
|FR-SPX-01|Support exit types: resignation, retirement, dismissal, discharge,<br>termination, death, each with its workflow variant.|M|SOP 1||
|FR-SPX-02|Death: HR-initiated; waive employee signature and exit interview; capture<br>nominee details and documents; pay nominee.|M|6.2||
|FR-SPX-03|Retirement: raise a case automatically from retirement age rule and date<br>of birth.|C|[A]||
|FR-ARC-01|Archive all letters, forms, approvals and the Top Sheet digitally after<br>settlement; retention period configurable.|M|6.5||
|FR-ARC-02|Generate clearance certificate after all gates are cleared; support<br>experience certificate request.|S|SOP p|.7 note [A]|



#### **6.8 SLA, Notifications and Escalation (NTF)** 

|**ID**|**Requirement (the system shall...)**|**Pri**||**Source**|
|---|---|---|---|---|
|FR-NTF-01|Calculate due dates per SOP cl. 6.6 in working days using the holiday<br>calendar; post-LWD tasks run from LWD.|M|6.6||
|FR-NTF-02|Send email/in-app/SMS reminders one day before due and on breach,<br>escalating to Department Head, Head of HR, then GCPO with directive<br>wording stating the task, delay in days, impact on the employee's<br>payment and required action date.|M|[A]||
|FR-NTF-03|Show overdue tasks by department on a live dashboard.|M|[A]||



CONFIDENTIAL - Internal use only | Page 7 of 10 

NeosCoder Limited | FRD - Employee Resignation, Offboarding & Final SettlementNC/FRD/HR/OFB/001 | v1.0 Draft 

#### **6.9 Reporting (RPT)** 

|**ID**|**Requirement (the system shall...)**|**Pri**||**Source**|
|---|---|---|---|---|
|FR-RPT-01|Separation register by exit type, unit, department, job type and period.|M|[A]||
|FR-RPT-02|Pending clearance by department with ageing.|M|[A]||
|FR-RPT-03|SLA compliance: planned vs actual WD per step.|M|6.6||
|FR-RPT-04|Settlement register: payable, deductions, net, payment type and status;<br>recoveries outstanding.|M|Top S|heet|
|FR-RPT-05|SOP review-date reminder and audit-trail report; all reports export to<br>XLSX and PDF.|S|G1||



## **7. Calculation Rules** 

_Derived from the Top Sheet formulas; items marked 'confirm' need HR/Finance sign-off._ 

|**ID**|**Item**|**Rule**|**Top Sheet Cell**|
|---|---|---|---|
|CR-01|Basic|ROUND(Gross / 2, 0) - 50% of gross; make the ratio<br>configurable|B21|
|CR-02|Pro-rata salary|(Gross / days in month) x days payable, per month line|G21-G22|
|CR-03|TA/DA|Rate x quantity per line; sum of lines|G25-G28|
|CR-04|Gratuity|Basic x years x factor (factor: confirm)|G32|
|CR-05|Mobile|(Amount / days in month) x days payable|G34|
|CR-06|Net payable|ROUND(Total payable - Total deductions, 0)|H39, J39, K21, K39|
|CR-07|Length of service|Years, months and days between joining date and LWD,<br>days counted inclusive (+1)|F14|
|CR-08|Notice shortfall|(Gross / days in month) x shortfall days (day basis:<br>confirm)|New; SOP 6.3.3|
|CR-09|SLA due date|Start date + SLA working days, excluding weekends and<br>holidays|New; SOP 6.6|



## **8. Data Requirements** 

|**Entity**|**Key Fields**|
|---|---|
|Employee Master|Enroll, Employee Code, Name, Designation, Department, Unit, Job Station, Office/Personal<br>Contact, Email, Job Type, Joining Date, Last Work, Bank Account No, Account Name, Branch,<br>Status|
|Separation Case|Case ID, Exit Type, Resignation Date, Requested LWD, Approved LWD, Notice<br>Required/Served/Shortfall, Reason, Status, Reference No. and Date|
|Clearance Task|Case ID, Department, Assignee, Comments, Dues Amount, Status, Receive Date, Release<br>Date, E-signature, SLA Due|
|Asset Return|Case ID, Asset Type, Asset Tag, Condition, Damage Value, Returned Date|
|Exit Interview|Case ID, Mode, Date, Interviewer, Template, Responses|
|Settlement Sheet|Version, Calculation Date, Payable lines, Deduction lines, Net Payable, Amount in Words,<br>Payment Type, Payment Reference|
|Approval Log|Case ID, Step, Approver, Action, Comment, Timestamp|



## **9. Non-Functional, Integration and Migration Requirements** 

|**Area**|**Requirement**|
|---|---|
|Security|Role-based access; bank account numbers and contacts masked by default with access logged;<br>encryption in transit and at rest; SSO|
|Audit|Immutable trail of who, what, when, old and new value for every action, approval and recalculation|
|Performance|Employee lookup under 2 seconds on 30,000+ records; support concurrent use by all departments|
|Availability|99.5% during business hours; daily backup; documented recovery|



CONFIDENTIAL - Internal use only | Page 8 of 10 

NeosCoder Limited | FRD - Employee Resignation, Offboarding & Final SettlementNC/FRD/HR/OFB/001 | v1.0 Draft 

|**Area**|**Requirement**|
|---|---|
|Usability|Responsive web, English with Bangla labels optional; printable forms matching current layouts|
|Integration|Employee master/HRIS, attendance, salary/ERP F&A, AEFPS and canteen ledgers, asset register,<br>email/identity directory, email/SMS gateway|
|Migration|Load InactiveEmployee master (29,930 records) after cleansing: de-duplicate Employee Code,<br>validate Enroll uniqueness, flag blank LWD, joining date, job type and bank details for HR<br>correction before use in a case|



## **10. Assumptions and Open Issues** 

|**#**|**Item**|**Decision Owner**|
|---|---|---|
|O-1|Confirm notice period days per job type and grade (SOP silent).|HR, Legal|
|O-2|Supply appendices 9.2-9.7 (Factory/Sales clearance, exit interview,<br>handover-takeover, admin checklist).|HR|
|O-3|Confirm PF and Gratuity eligibility, factor and WPPF treatment per job<br>type.|F&A, HR|
|O-4|Confirm sequence Head of HR and Head of F&A/CFO vs GCPO<br>instruction, and DoA limits.|GCPO, CFO|
|O-5|Confirm whether Legal and director-withdrawal gates apply to all<br>employees or nominated directors only.|CFO, Legal|
|O-6|Confirm day basis for notice shortfall deduction and negative-net<br>recovery policy.|F&A, IAC|
|O-7|Correct SOP cl. 3.2 reference and refresh the lapsed review date.|HR|



## **11. SOP Traceability** 

|**SOP Clause**|**Requirement IDs**|
|---|---|
|1, 2 Objective, scope|FR-SPX-01, FR-RES-05|
|3.3, 6.1.4 Exit interview|FR-EXI-01 to 03|
|6.1.1-6.1.3 Resignation<br>routing|FR-RES-01 to 04, FR-CLR-08|
|6.1.5-6.1.6, 6.4<br>Settlement and payment|FR-SET-01 to 09, FR-APR-01 to 06|
|6.2 Death|FR-SPX-02|
|6.3 Notice period|FR-NTC-01 to 05|
|6.5 Archive|FR-ARC-01, FR-APR-06|
|6.6 Timeline|FR-NTF-01 to 03, FR-RPT-03|
|7.1-7.8 Departmental<br>duties|FR-CLR-01 to 12|
|7.9-7.13 Finance, IAC,<br>GCPO|FR-SET-09, FR-APR-01 to 04|
|Finance note (p.7)|FR-CLR-02, FR-ARC-02|



CONFIDENTIAL - Internal use only | Page 9 of 10 

NeosCoder Limited | FRD - Employee Resignation, Offboarding & Final SettlementNC/FRD/HR/OFB/001 | v1.0 Draft 

## **12. Approval and Sign-off** 

By signing, the approvers confirm that this FRD correctly reflects the agreed scope and requirements for development. 

|**Role**|**Name**|**Designation**|**Signature**|**Date**|
|---|---|---|---|---|
|Prepared By|Nafisa Anjum|Senior Executive,<br>NeosCoder Limited|||
|Approved By||Chairman|||
|Approved By|Shoab Mahmood Al Naoshad|Chief Technology Officer<br>(CTO)|||



CONFIDENTIAL - Internal use only | Page 10 of 10 

