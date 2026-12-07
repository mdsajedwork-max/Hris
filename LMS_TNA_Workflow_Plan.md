# HR Connect — LMS / Online TNA (MDP) Module
## Detailed Work & Flow Design · v2

**Inputs used**
| File | What it gives |
|---|---|
| `MDP Form - Tentative.pdf` | Target UI in HR Connect (login, Create MDP, supervisor block, training dropdown, MDP list, admin panel) |
| `Training Offering & Designation - Master Sheet.xlsx` | **Master data**: 32 designations → 3 levels, Common Training (Soft / IT / Physio) by level, Functional Training by Cluster Department × level |
| `Sample Database - MDP.xlsx` | Target **output shape**: one row per employee × training (810 rows, 112 employees) |
| `Corporate - MDP Form 2026-27.csv` | Current Google Form output (591 responses) — used for gap analysis |

---

## 1. Design Principles

1. **ERP is the source of truth** for identity, designation, department, business, supervisor. The employee never types these.
2. **Level drives everything.** Designation → Level (Top / Mid / Junior) → which courses appear.
3. **Cluster Department** (not raw ERP department) drives functional courses.
4. **Rules are data, not code.** Category limits, cycle dates, catalog and eligibility are all admin-configurable.
5. **Line-item status.** Every selected training is its own record — it can be approved, rejected, batched and completed independently.
6. **Closed loop.** Completed trainings write back to the *Last Five Years Training History* panel, which feeds the next cycle.

---

## 2. Master Data Model (from the Master Sheet)

### 2.1 Hierarchy used for filtering

```mermaid
flowchart TD
    E["Employee (ERP)"] --> D1["Designation"]
    E --> D2["ERP Department"]
    E --> D3["Business / Company"]
    E --> D4["Supervisor (ERP reporting line)"]
    D1 -->|designation_level_map| L["Level: Top / Mid / Junior"]
    D2 -->|cluster_map| C["Cluster Department (17)"]
    L --> CT["Common Training<br/>Soft Skills · IT Skills · Physio<br/>filtered by Level"]
    L --> FT["Functional Training<br/>filtered by Cluster + Level"]
    C --> FT
    CT --> DD["Training dropdown shown to employee"]
    FT --> DD
    D3 --> AD["Admin filters, reports, budget"]
```

### 2.2 Level (Designation Level sheet)

| Level | Count | Examples |
|---|---|---|
| Top | 12 | AGM, DGM, GM, Sr. GM, Director, CEO, COO, CFO, Business Head, Head of Business, NSM, Adviser |
| Mid | 6 | Assistant Manager, Deputy Manager, Manager, Senior Manager, Sales Manager, Physiotherapist |
| Junior | 14 | Junior Executive → Senior Executive, Officers, Engineers, MTO, Microbiologists, Medical Officer |

Full list: Appendix A.1. Any ERP designation not in this table → **"Unmapped"** queue for HR; employee sees an error message, not an empty form.

### 2.3 Cluster Departments (17)

Accounts & Finance · Admin / RMD · Architectural Planning & Design / New Project · Brand / Marketing / Digital / Creative / Media / Publication · Business Development & Research / MIS · Civil / Furniture / Clemon Sports · Event / Trust · Export / Commercial · **Factory** · Fair Price Shop / Fair Value · HR · Internal Audit, Compliance, Legal, Regulatory, Corporate Affairs · IT · Production / Dairy / Juice & Drinks / QC / PD · Sales (HORECA, MT, RTM, Distribution, Sales Admin) · Security · Supply Chain / Purchase / Store / Transport / Cooler / Outdoor

`cluster_map` = many ERP departments → one cluster. **Factory** is new vs the Google Form; decide whether it is mapped by department or by **workplace/location type** (open question Q2).

### 2.4 Training catalog — size

| Category | Unique titles | Top | Mid | Junior | Filter key |
|---|---|---|---|---|---|
| Soft Skills | 32 | 15 | 26 | 14 | Level |
| IT Skills | 12 | 12 | 12 | 12 | Level (same list today) |
| Physio | 4 | 4 | 4 | 4 | Level (same list today) |
| Functional | 48 | 46 rows | 71 rows | 64 rows | Cluster + Level |
| Additional | free text | — | — | — | none |

Important: some titles appear in **both** Common and Functional (e.g., *Customer Service Excellence, Workplace Efficiency & Productivity Improvement, TOT, Professional Etiquettes, Response Handling*). Store **one course record** and attach many **offering rules** (category + level + cluster). The same course must not be selectable twice by one employee.

### 2.5 Selection rules (per cycle, configurable)

| Category | Min | Max | Notes |
|---|---|---|---|
| Soft Skills | 1 | 2 | |
| IT Skills | 1 | 2 | |
| Physio | 1 | 1 | |
| Functional | 0 | 3 (recommended) | Sample DB shows up to 9 — set a cap |
| Additional | 0 | 2 | Title + justification + In-house/External |

---

## 3. End-to-End Process Flow

```mermaid
flowchart TD
    subgraph S0["HR Admin · Setup (June)"]
        A1["Upload / maintain Master Sheet<br/>Designation-Level · Clusters · Catalog"] --> A2["Create Appraisal Period / TNA Cycle<br/>e.g. 2026-2027"]
        A2 --> A3["Set rules: open-close dates,<br/>category limits, eligible Business / Level"]
        A3 --> A4["Run pre-check: unmapped designations,<br/>missing supervisor, missing cluster"]
        A4 --> A5["Publish cycle → email / SMS / HR Connect banner"]
    end

    subgraph S1["Employee · Nomination (July)"]
        A5 --> B1["Login: Staff ID + ERP password"]
        B1 --> B2["Create MDP: profile auto-filled from ERP"]
        B2 --> B3["Supervisor block auto-linked from ERP"]
        B3 --> B4["Required Training: filtered dropdowns<br/>by Level + Cluster"]
        B4 --> B5{"Rules valid?"}
        B5 -- No --> B4
        B5 -- Yes --> B6["Submit → status: Pending Supervisor"]
        B6 --> B7["MDP List: view status, edit until approved"]
    end

    subgraph S2["Supervisor · Review"]
        B6 --> C1["Pending Approvals list"]
        C1 --> C2{"Decision per training"}
        C2 -- "Approve all/partial" --> C3["Supervisor Approved"]
        C2 -- "Return with comment" --> B7
        C2 -- "Add / replace training" --> C3
        C1 -. "no action in SLA" .-> C4["Reminder → escalate to HOD"]
    end

    subgraph S3["HR · Consolidation (August)"]
        C3 --> D1["HR review queue"]
        D1 --> D2["Map Additional requests<br/>to catalog / new course / decline"]
        D2 --> D3["HR Approved → MDP form locked<br/>printable MDP generated"]
        D3 --> D4["Close cycle · TNA Demand Report<br/>Export-1 / Export-2"]
    end

    subgraph S4["HR · Plan and Assign (Sep onward)"]
        D4 --> E1["Annual Training Calendar"]
        E1 --> E2["Create batches per course<br/>by level, cluster, location, business"]
        E2 --> E3["Auto-fill batch from approved demand"]
        E3 --> E4["Assign / enroll · notify employee + supervisor"]
    end

    subgraph S5["Delivery and Closure"]
        E4 --> F1["Attendance · assessment"]
        F1 --> F2["Feedback · supervisor effectiveness review"]
        F2 --> F3["Write to Training History<br/>(Title, Type, Competency Type, Done Date)"]
        F3 -. "shown in next cycle's form" .-> B2
    end
```

### Annual calendar

| Month | Activity |
|---|---|
| June | Master data refresh, cycle setup, pre-check |
| 1–31 July | Employee nomination |
| July – mid Aug | Supervisor review (rolling, SLA 5 working days) |
| Aug | HR consolidation, lock, demand report |
| Sep – Jun | Batching, delivery, evaluation |

---

## 4. Screen-by-Screen Design

### 4.1 Login (slide 01)

- Fields: Staff ID, Password → authenticate against ERP (API / LDAP / shared DB view).
- Slide text says *email ID*, screenshot says *Staff ID* → support **both** (one identifier field).
- Role resolved after login: Employee, Supervisor (has direct reports), HR Admin, Super Admin.
- Lockout after 5 failed attempts; "Forgot password" redirects to ERP.

### 4.2 Create MDP — Employee Information (slide 02/03)

| Field | Source | Editable |
|---|---|---|
| Appraisal Period | Active cycle | No |
| Staff ID | Login session | No (Yes only for HR "Add MDP on behalf") |
| Employee Name, Designation, Department, Business | ERP | No |
| Level, Cluster Department | Derived (show as badge) | No |
| Date of Birth, Joining Date, Current Position, Present Job Started On | ERP | No |
| Official Email, Mobile | ERP pre-fill | Yes (validated format) |
| Qualification | ERP if available, else text | Yes |
| Signature | Upload PNG/JPG ≤ 500 KB, or reuse saved signature | Yes |

**Right panel — Last Five Years Training History:** SN, Training Title, Training Type, Competency Type, Done Date + Download. Use it to flag courses already completed (see 4.4).

### 4.3 Supervisor block (slide 03)

```mermaid
flowchart TD
    S1{"ERP has reporting supervisor?"} -- Yes --> S2["Auto-fill Staff ID, Name, Designation,<br/>Email, Mobile · read-only"]
    S1 -- No --> S3["Employee types Supervisor Staff ID + Enter"]
    S3 --> S4{"Valid, active employee,<br/>not self?"}
    S4 -- No --> S5["Error: invalid supervisor"] --> S3
    S4 -- Yes --> S6["Auto-fill details · flag 'manual supervisor'<br/>for HR verification"]
    S2 --> S7["Approver for this MDP"]
    S6 --> S7
```

Recommendation: ERP auto-link as default; manual entry only as fallback, because a wrong supervisor routes the approval to the wrong person.

### 4.4 Required Training (slide 04) — recommended layout

The tentative design has generic *Select Training Title* rows with "+". Because limits are per category, split into category sections, each with its own filtered dropdown and counter:

```
Required Training — in-house or external training you think the Company should organize

[Soft Skills]   (1 of 2 selected)   [ Select ▼ ] [+]
[IT Skills]     (2 of 2 selected)   [ Select ▼ ] (+ disabled)
[Physio]        (0 of 1 selected)   [ Select ▼ ]
[Functional – Supply Chain / Junior] (optional, max 3) [ Select ▼ ] [+]
[Additional – not in list] (optional, max 2)
     Title [_____]  Type (In-house / External)  Justification [_____]
```

Dropdown behaviour:
- Options = catalog filtered by Level (+ Cluster for Functional), active only, for this cycle.
- Already selected → removed from other dropdowns.
- In last 5 years' history → shown with "Completed on dd-mm-yyyy" and disabled (or warning — Q5).
- Searchable dropdown (Soft Skills Mid has 26 items).

Buttons: **Save Draft**, **Submit**, Reset.

### 4.5 Filtering logic (core algorithm)

```mermaid
flowchart TD
    P1["Load employee from ERP"] --> P2{"Designation in level map?"}
    P2 -- No --> X1["Block form · notify HR · 'Unmapped designation'"]
    P2 -- Yes --> P3["level = map(designation)"]
    P3 --> P4{"ERP dept in cluster map?"}
    P4 -- No --> X2["Show Common only · Functional hidden · flag HR"]
    P4 -- Yes --> P5["cluster = map(dept)"]
    P5 --> P6["Common list = offerings WHERE category IN Soft, IT, Physio AND level = level"]
    X2 --> P6
    P5 --> P7["Functional list = offerings WHERE category = Functional AND level = level AND cluster = cluster"]
    P6 --> P8["Remove completed-in-history · remove inactive"]
    P7 --> P8
    P8 --> P9["Render dropdowns with category limits"]
```

```sql
-- dropdown query
SELECT o.offering_id, c.title, o.category
FROM training_offering o
JOIN course c ON c.course_id = o.course_id
WHERE o.cycle_id = :cycle
  AND o.level = :emp_level
  AND (o.category <> 'Functional' OR o.cluster_id = :emp_cluster)
  AND c.is_active = 1
ORDER BY o.category, c.title;
```

### 4.6 Validation on Submit

| # | Rule | Message |
|---|---|---|
| V1 | Cycle open (today between open/close) | "MDP submission is closed for 2026-2027" |
| V2 | One MDP per employee per period | Opens existing MDP in edit mode instead |
| V3 | Category min/max | "Select up to 2 Soft Skills" |
| V4 | Course belongs to employee's level/cluster (server-side recheck) | Reject tampered request |
| V5 | No duplicate course across categories | "Already selected under Soft Skills" |
| V6 | Additional: title ≥ 5 chars, not "NO"/"N/A", justification required | |
| V7 | Supervisor resolved and ≠ self | |
| V8 | Signature present (if mandatory) | |

### 4.7 MDP List — Employee (slide 05)

Columns: SN, Staff ID, Name, Designation, Department, Business, Official Email, Mobile, Appraisal Period, MDP Status, Action.
Filter: Period. Actions by status: **Edit** (Draft / Returned / Pending Supervisor), **View**, **Print MDP** (after approval), **Withdraw** (before approval).

### 4.8 Supervisor screens (new — not in tentative PDF)

- **Team MDP Approvals**: list of direct reports' MDPs with status filter, bulk approve.
- **Review page**: employee info + history panel + training list with per-line action:

| Action | Effect |
|---|---|
| Approve | line → Supervisor Approved |
| Reject | reason mandatory; line → Rejected |
| Replace | pick from the employee's eligible list only |
| Add | add an eligible course (source = Supervisor) |
| Return | whole MDP back to employee with comment |

- **Nominate**: create MDP for a team member who didn't submit (source = Supervisor).

### 4.9 Approved MDP view / print (slide 06)

Read-only printable form (format of *Sample MDP Form.xlsx* — **not shared yet; needed** to match layout). Contains employee block, supervisor block, approved trainings grouped by category, signatures, approval timestamps. Generate PDF.

### 4.10 Admin Panel (slide 07)

- Header: **MDP Count** (by filter), Add MDP (on behalf), Export-1, Export-2, Reload.
- Filters: Period, Business, Department/Cluster, Employee, **+ Level, Status, Category, Training Title, Supervisor**.
- Row action: Print MDP, View, Override status (with reason, audited), Reassign supervisor.

**Export definitions**

| Export | Shape | Columns |
|---|---|---|
| Export-1 (Summary) | 1 row per employee | Staff ID, Name, Designation, Level, Department, Cluster, Business, Email, Mobile, Supervisor, Period, Status, Soft 1–2, IT 1–2, Physio, Functional 1–n, Additional 1–2 |
| Export-2 (Detail) | 1 row per employee × training — **matches Sample Database** | SL, Enroll Number, Name, Designation, Cluster Department, Training Name, Training Category (+ Level, Business, Line Status, Approved By, Approved On) |

**Admin dashboards**
- Submission tracker: eligible vs submitted vs approved, by Business / Cluster / Level.
- Pending with supervisor (aging > SLA).
- Demand heatmap: Training × Level × Cluster (headcount) → direct input for batch sizes.
- Additional requests list for mapping.
- Data exceptions: unmapped designations, missing supervisor, manual supervisors.

---

## 5. Approval Workflow & Status

```mermaid
stateDiagram-v2
    [*] --> Draft: Save draft
    Draft --> PendingSupervisor: Submit
    PendingSupervisor --> Draft: Employee edits / withdraws
    PendingSupervisor --> Returned: Supervisor returns
    Returned --> PendingSupervisor: Resubmit
    PendingSupervisor --> PendingHR: Supervisor approves
    PendingSupervisor --> Escalated: SLA breached
    Escalated --> PendingHR: HOD approves
    PendingHR --> Returned: HR returns
    PendingHR --> Approved: HR approves (form locked)
    Approved --> [*]
```

**Line-item status (each training):** Proposed → Supervisor Approved / Rejected → HR Approved / Deferred → Scheduled → Enrolled → Completed / No-show.

**Edit rule (from slide 05):** editable by employee only in Draft, Pending Supervisor, Returned. Locked from Pending HR onward. HR can unlock with reason.

**SLA:** Supervisor 5 working days → reminder day 3 → escalation to HOD day 5 → HR can approve on behalf after cycle close.

### Approval sequence

```mermaid
sequenceDiagram
    actor Emp as Employee
    participant HRC as HR Connect
    participant ERP
    actor Sup as Supervisor
    actor HR as HR Admin
    Emp->>HRC: Login (Staff ID + password)
    HRC->>ERP: Authenticate + fetch profile, supervisor
    ERP-->>HRC: Designation, Dept, Business, Supervisor
    HRC-->>Emp: Create MDP (auto-filled, filtered trainings)
    Emp->>HRC: Submit MDP
    HRC->>Sup: Email + in-app: approval pending
    Sup->>HRC: Approve / modify / return
    HRC->>Emp: Status update
    HRC->>HR: Appears in HR review queue
    HR->>HRC: Approve → lock → printable MDP
    HR->>HRC: Close cycle, export, plan batches
```

---

## 6. After TNA — Planning & Assignment Flow

```mermaid
flowchart TD
    T1["Cycle closed · approved line items"] --> T2["Demand report<br/>course × level × cluster × location"]
    T2 --> T3{"Demand ≥ min batch size?"}
    T3 -- No --> T4["Merge across clusters/business,<br/>offer online, or defer to next cycle"]
    T3 -- Yes --> T5["Create batch: date, venue/online,<br/>trainer (in-house/external), capacity, cost"]
    T4 --> T5
    T5 --> T6["Auto-assign nominees<br/>priority: supervisor-added > self, then earliest submit"]
    T6 --> T7{"Over capacity?"}
    T7 -- Yes --> T8["Waitlist → next batch"]
    T7 -- No --> T9["Enroll · notify employee + supervisor · calendar invite"]
    T8 --> T9
    T9 --> T10{"Attended?"}
    T10 -- No --> T11["No-show · supervisor notified · re-batch once"]
    T11 --> T9
    T10 -- Yes --> T12["Assessment / feedback"]
    T12 --> T13["Completed → Training History<br/>Type: In-house/External · Competency: category"]
    T13 --> T14["Reports: TNA vs delivered, man-hours, cost/head"]
```

HR can also **directly assign** mandatory courses (e.g., Labour Law, FSSC 22000 for Factory) outside the MDP — source = HR, skips supervisor approval.

---

## 7. Database Design

```mermaid
erDiagram
    EMPLOYEE ||--o{ MDP : submits
    EMPLOYEE }o--|| DESIGNATION : has
    DESIGNATION }o--|| LEVEL : "mapped to"
    EMPLOYEE }o--|| ERP_DEPARTMENT : in
    ERP_DEPARTMENT }o--|| CLUSTER : "mapped to"
    CYCLE ||--o{ MDP : contains
    CYCLE ||--o{ OFFERING : defines
    COURSE ||--o{ OFFERING : "offered as"
    MDP ||--o{ MDP_LINE : has
    OFFERING ||--o{ MDP_LINE : selected
    MDP_LINE ||--o{ APPROVAL_LOG : tracks
    COURSE ||--o{ BATCH : runs
    BATCH ||--o{ ENROLLMENT : has
    MDP_LINE ||--o| ENROLLMENT : fulfils
    EMPLOYEE ||--o{ TRAINING_HISTORY : has
```

| Table | Key columns |
|---|---|
| `level` | level_id, name (Top/Mid/Junior), sort |
| `designation` | designation_id, name (trimmed), level_id, erp_code |
| `cluster` | cluster_id, name |
| `erp_department_cluster` | erp_dept_id, cluster_id, business_id (optional override) |
| `course` | course_id, title, default_type (In-house/External), competency_type, duration_hrs, cost_per_head, is_active |
| `training_offering` | offering_id, cycle_id, course_id, category (Soft/IT/Physio/Functional), level_id, cluster_id (NULL for common) — **unique(cycle, course, category, level, cluster)** |
| `cycle` | cycle_id, appraisal_period, open_date, close_date, sup_sla_days, status |
| `cycle_category_rule` | cycle_id, category, min_select, max_select |
| `mdp` | mdp_id, cycle_id, staff_id, snapshot fields (designation, level, dept, cluster, business, email, mobile, qualification), signature_path, supervisor_staff_id, supervisor_source (ERP/Manual), status, submitted_at, approved_at — **unique(cycle_id, staff_id)** |
| `mdp_line` | line_id, mdp_id, offering_id NULL, category, additional_title, additional_type, justification, source (Self/Supervisor/HR), line_status, reject_reason |
| `approval_log` | log_id, mdp_id, line_id NULL, actor_staff_id, role, action, comment, created_at |
| `batch` | batch_id, course_id, cycle_id, start_dt, end_dt, mode, venue, trainer, capacity, cost |
| `enrollment` | enrollment_id, batch_id, line_id, staff_id, attendance, score, completion_status |
| `training_history` | staff_id, title, training_type, competency_type, done_date, source (LMS/legacy) |

**Snapshot rule:** store designation/level/dept/cluster on `mdp` at submit time — ERP changes after submission (promotion, transfer) must not change historical TNA.

---

## 8. Notifications

| Event | To | Channel |
|---|---|---|
| Cycle published | All eligible | Email + HR Connect banner |
| 7 / 3 / 1 days before close | Not submitted | Email |
| MDP submitted | Supervisor (cc employee) | Email + in-app |
| Supervisor SLA day 3 / day 5 | Supervisor / HOD | Email |
| Returned / approved / rejected line | Employee | Email + in-app |
| Enrolled, 1 day before session | Employee + supervisor | Email + calendar |
| Feedback / effectiveness review due | Employee / supervisor | Email |

---

## 9. Roles & Permissions

| Feature | Employee | Supervisor | HOD | HR Admin | Super Admin |
|---|:-:|:-:|:-:|:-:|:-:|
| Create / edit own MDP | ✓ | ✓ | ✓ | | |
| Approve team MDP | | ✓ | ✓ (escalated) | ✓ (override) | |
| Add MDP on behalf | | team | dept | all | |
| Admin list, filters, exports | | team view | dept view | ✓ | ✓ |
| Manage catalog, levels, clusters, cycles | | | | ✓ | ✓ |
| Batches, enrollment, attendance | | | | ✓ | |
| Audit log, role management | | | | | ✓ |

Data scope: HR Admin can be restricted per **Business** (needed at group scale — admin panel shows MDP count 11,059).

---

## 10. Data Quality Findings → Rules They Justify

| Finding | Source | Rule in new system |
|---|---|---|
| 13 rows where Junior staff chose Top-level courses (e.g., *High Impact Leadership Programme*) | Sample DB vs Master | Level auto-derived; server-side eligibility check (V4) |
| 45 Junior responses routed to senior section | CSV | Same as above |
| 25 duplicate employee-training rows; 7 employees with >2 Soft Skills, 6 with >2 IT, 7 with >1 Physio | Sample DB | One MDP per cycle (V2); category limits (V3) |
| *Excel Essentials – intermediate Level* used but not in master | Sample DB | Dropdown only from catalog; add course to master or retire |
| "NO" and blank values in Additional | Sample DB, CSV | V6 |
| Up to 9 functional trainings per person | Sample DB | Functional cap (configurable) |
| Duplicate row *Business Leadership Programme – Top* in master | Master Sheet | Unique key on offering |
| "Officer " with trailing space | Master Sheet | Trim on import |

---

## 11. Integration with ERP

| Need | Method | Frequency |
|---|---|---|
| Authentication | ERP auth API / LDAP | Real-time |
| Employee profile, designation, department, business, DOB, joining | API or read-only DB view | Real-time on form open + nightly sync |
| Supervisor (reporting line) | Same | Nightly + on form open |
| Training history (legacy) | One-time import | Once |
| Completed training write-back | API | On completion |

---

## 12. Master Sheet Import (Admin feature)

1. Admin uploads the Master Sheet (3 tabs: Designations, Common Training, Functional Trainings).
2. System trims, de-duplicates, matches titles to existing `course` (case-insensitive), creates new courses.
3. Preview diff: new / changed / removed offerings, unmapped ERP designations and departments.
4. Admin confirms → offerings created for the selected cycle. Previous cycle untouched.

---

## 13. Build Plan

| Sprint | Scope | Done when |
|---|---|---|
| 1 | ERP login, profile sync, level & cluster mapping, Master Sheet import | Any employee login shows correct Level + Cluster |
| 2 | Create MDP form, supervisor block, filtered dropdowns, validations, draft/submit, employee MDP list | Employee can submit valid MDP |
| 3 | Supervisor approval, return/edit, SLA reminders, escalation | End-to-end approval works |
| 4 | Admin panel, filters, MDP count, Export-1/2, print MDP PDF, dashboards | HR can close cycle from system |
| 5 | Batches, assignment, enrollment, notifications | HR can schedule from approved demand |
| 6 | Attendance, feedback, history write-back, reports | Loop closed for next cycle |

---

## 14. Open Questions for HR

1. Login identifier: Staff ID, email, or both?
2. **Factory** cluster: mapped by department or by work location?
3. Is HR approval required after supervisor, or does supervisor approval finalize the MDP?
4. Functional and Additional caps (recommended 3 and 2)?
5. Completed courses in last 5 years: block or only warn?
6. Signature: keep upload, or replace with login-based digital acknowledgment?
7. Please share **Sample MDP Form.xlsx** (approved form layout, slide 06).
8. What do Export-1 and Export-2 contain today? (Section 4.10 proposes definitions.)
9. Is HOD a second approval level or only an escalation point?
10. Will catalog differ by Business, or one catalog group-wide?

---

## Appendix A — Master Data (from Training Offering & Designation Master Sheet)

### A.1 Designation → Level (32 designations)

| Level | Designations |
|---|---|
| **Top** | Adviser, Assistant General Manager, Business Head, CFO, Chief Executive Officer, Chief Operating Officer, Deputy General Manager, Director, General Manager, Head of Business, National Sales Manager, Sr. General Manager |
| **Mid** | Assistant Manager, Deputy Manager, Manager, Physiotherapist, Sales Manager, Senior Manager |
| **Junior** | Assistant Engineer, Assistant Officer, Engineer, Executive, Junior Executive, Management Trainee Officer, Medical Officer, Microbiologist, Officer, Senior Engineer, Senior Executive, Senior Microbiologist, Senior Officer, Sub Assistant Engineer |

### A.2 Common Training × Level


**Soft Skills** (32 titles)

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Agile / Situational Leadership | ✓ | ✓ |  |
| Change Management | ✓ | ✓ |  |
| Stress Management | ✓ | ✓ | ✓ |
| Problem Solving & Decision Making |  | ✓ |  |
| Effective Supervisory Management |  | ✓ |  |
| Effective Coaching for Result | ✓ | ✓ |  |
| The Art of Effective Feedback |  | ✓ |  |
| Conflict Management | ✓ | ✓ |  |
| Training of Trainers (TOT) |  | ✓ | ✓ |
| DISC Model for Effective Communication Skills |  | ✓ | ✓ |
| Leadership and Emotional Intelligence | ✓ | ✓ |  |
| Strategic Growth Mindset | ✓ | ✓ |  |
| Professional Etiquettes |  | ✓ | ✓ |
| Negotiation Master Class | ✓ | ✓ |  |
| Customer Service Excellence |  | ✓ | ✓ |
| Effective Customer Response Handling Techniques |  | ✓ | ✓ |
| SWOT Analysis for Designing Future |  | ✓ | ✓ |
| Art of Priority Management |  | ✓ | ✓ |
| Presentation Skills |  | ✓ | ✓ |
| Effective Meeting Conduction |  |  | ✓ |
| Leaders Communication Skill |  | ✓ |  |
| Personal Leadership for Success |  |  | ✓ |
| Ansoff Matrix: Strategy for Growth |  | ✓ | ✓ |
| Response Handling: Complaints to Opportunities |  | ✓ | ✓ |
| High Impact Leadership Programme | ✓ |  |  |
| Leading and Building a Culture of Innovation | ✓ |  |  |
| Managerial Leadership and Team Effectiveness | ✓ |  |  |
| Business Leadership Programme | ✓ |  |  |
| Managerial Competencies for 21st Century |  | ✓ |  |
| Strategic Thinking for Business Growth | ✓ | ✓ |  |
| Workplace Efficiency & Productivity Improvement |  | ✓ | ✓ |
| Artificial Intelligence for Enhancing Productivity | ✓ | ✓ |  |

**IT Skills** (12 titles)

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Excel Essentials – Basic Level | ✓ | ✓ | ✓ |
| Excel Formulas & Functions – Level 1 | ✓ | ✓ | ✓ |
| Excel Charts & Data Visualisation | ✓ | ✓ | ✓ |
| Conditional Formatting & Data Highlighting | ✓ | ✓ | ✓ |
| Advanced Formulas – VLOOKUP & XLOOKUP | ✓ | ✓ | ✓ |
| PivotTables & PivotCharts for Reporting | ✓ | ✓ | ✓ |
| Excel Dashboards & Business Reporting | ✓ | ✓ | ✓ |
| Microsoft Excel - Advance Level | ✓ | ✓ | ✓ |
| MS PowerPoint - Basic Level | ✓ | ✓ | ✓ |
| MS PowerPoint - Advance Level | ✓ | ✓ | ✓ |
| AI-Powered PowerPoint Presentation Creation | ✓ | ✓ | ✓ |
| Mastering Microsoft Outlook | ✓ | ✓ | ✓ |

**Physio** (4 titles)

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Text Neck Syndrome | ✓ | ✓ | ✓ |
| Ergonomics Rehabilitation | ✓ | ✓ | ✓ |
| Flexibility and Stretching | ✓ | ✓ | ✓ |
| Back Pain and Its Management | ✓ | ✓ | ✓ |

### A.3 Functional Training × Cluster Department × Level


**Accounts And Finance / Finance & Accounts**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Credit Management |  | ✓ | ✓ |
| Forecasting the Future: Data-Driven Financial Planning | ✓ | ✓ | ✓ |
| Building a Resilient Financial Plan: Lessons from Crisis Management | ✓ | ✓ | ✓ |
| Turning Data into Strategy: From Insight to Action | ✓ | ✓ | ✓ |

**Factory**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| FSSC 22000: Food Safety Management System | ✓ | ✓ | ✓ |
| 5S for Productivity Improvement | ✓ | ✓ | ✓ |
| Workplace Efficiency & Productivity Improvement | ✓ | ✓ | ✓ |
| Lean Six Sigma | ✓ | ✓ | ✓ |
| Kaizen: A Simplified Approach for Opertional Excellence | ✓ | ✓ | ✓ |
| Total Productive Maintenance (TPM): Minimizing Downtime | ✓ | ✓ | ✓ |
| Awareness of KPI, JD & SOP | ✓ | ✓ | ✓ |
| Factory Administration & Compliance Management | ✓ | ✓ | ✓ |
| Bangladesh Labour Law | ✓ | ✓ | ✓ |

**Admin / Resource Management & Development**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Inventory and Warehouse Management |  | ✓ | ✓ |
| Legal Issues of Land and Property Management | ✓ | ✓ | ✓ |

**Architectural Planning & Design / New Project & Development**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Supply Chain Excellence: Modern Practices & Global Dynamics |  | ✓ | ✓ |
| Procurement Planning and Cost Optimization | ✓ | ✓ | ✓ |
| Turning Data into Strategy: From Insight to Action | ✓ | ✓ | ✓ |

**Brand / Marketing / Trade Marketing / Digital Marketing / Creative / Media Management / Publication**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Marketing Communication & Branding |  | ✓ | ✓ |
| Digital Marketing |  | ✓ | ✓ |
| Blue Ocean Strategy | ✓ | ✓ | ✓ |
| Marketing Applications of Machine Learning & AI | ✓ | ✓ |  |
| Training of Trainer (TOT) for Marketers |  | ✓ | ✓ |
| Turning Data into Strategy: From Insight to Action | ✓ | ✓ | ✓ |
| Pricing to Drive Profits | ✓ | ✓ |  |

**Business Development & Research / Market Audit & Business Intelligence / MIS**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Behavioral Economics in FMCG Marketing | ✓ | ✓ | ✓ |
| Forecasting the Future: Data-Driven Financial Planning | ✓ | ✓ | ✓ |

**Sales / Sales & Marketing / Institutional Sales / HORECA / Modern Trade / Distribution / RTM / Sales Monitoring & Tracking / Sales Admin**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Selling Skills Workshop |  | ✓ | ✓ |
| Selling Skills Follow-Up |  | ✓ |  |
| B2B Selling Strategy |  | ✓ | ✓ |
| B2B Lead Generation | ✓ | ✓ | ✓ |
| Customer Relationship Management | ✓ | ✓ | ✓ |
| Customer Service Excellence |  | ✓ | ✓ |
| Productivity Improvement of Sales Personnel |  | ✓ | ✓ |
| Negotiation Strategies: Creating and Maximizing Value | ✓ |  |  |
| Behavioral Economics in FMCG Marketing | ✓ | ✓ | ✓ |
| Negotiating and Influencing Skills for Leaders | ✓ | ✓ |  |

**Supply Chain / Purchase / Store / Transport / Cooler Management / Outdoor Management**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Supply Chain Excellence: Modern Practices & Global Dynamics |  | ✓ | ✓ |
| Inventory Management and Control |  | ✓ | ✓ |
| Procurement Planning and Cost Optimization | ✓ | ✓ | ✓ |
| Advanced Negotiation Skill | ✓ | ✓ | ✓ |
| Turning Data into Strategy: From Insight to Action | ✓ | ✓ | ✓ |

**Production / Dairy Operations / Juice & Drinks / Quality Control / Product Development and Quality Control**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Technical Training for Non-Technical Personnel |  |  | ✓ |
| Supply Chain Excellence: Modern Practices & Global Dynamics |  | ✓ | ✓ |
| Inventory Management and Control |  | ✓ | ✓ |
| Turning Data into Strategy: From Insight to Action | ✓ | ✓ | ✓ |

**HR**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Competency Based Interviewing | ✓ | ✓ |  |
| Behavioral Interviewing Techniques | ✓ | ✓ |  |
| Talent Management and Succession Planning | ✓ | ✓ |  |
| Bangladesh Labour Law | ✓ | ✓ | ✓ |
| Training of Trainers (TOT) |  | ✓ | ✓ |
| Workplace Efficiency & Productivity Improvement |  | ✓ | ✓ |

**IT**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Marketing Applications of Machine Learning & AI | ✓ | ✓ |  |
| Turning Data into Strategy: From Insight to Action | ✓ | ✓ | ✓ |
| Cybersecurity Awareness & Data Protection | ✓ | ✓ | ✓ |

**Internal Audit & Compliance / Legal Affairs / Regulatory Affairs / Corporate Affairs**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Procurement Risk and Fraud Prevention | ✓ | ✓ | ✓ |
| Legal Issues of Land and Property Management | ✓ | ✓ | ✓ |

**Civil / Furniture / Clemon Sports**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Procurement Planning and Cost Optimization | ✓ | ✓ | ✓ |
| Inventory Management and Control |  | ✓ | ✓ |
| Workplace Efficiency & Productivity Improvement |  | ✓ | ✓ |

**Fair Price Shop / Fair Value**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Customer Service Excellence |  | ✓ | ✓ |
| Customer Relationship Management | ✓ | ✓ | ✓ |
| Selling Skills Workshop |  | ✓ | ✓ |
| Inventory and Warehouse Management | ✓ | ✓ | ✓ |
| Behavioral Economics in FMCG Marketing | ✓ | ✓ | ✓ |
| Response Handling: Complaints to Opportunities |  | ✓ | ✓ |

**Export / Commercial**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Supply Chain Excellence: Modern Practices & Global Dynamics |  | ✓ | ✓ |
| Advanced Negotiation Skill | ✓ | ✓ | ✓ |

**Event / Trust**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Marketing / Communication |  | ✓ | ✓ |
| Event Management |  | ✓ | ✓ |
| Stakeholder Management | ✓ | ✓ | ✓ |
| Strategic Authority & Delegation | ✓ |  |  |

**Security**

| Training Title | Top | Mid | Junior |
|---|:-:|:-:|:-:|
| Workplace Efficiency & Productivity Improvement |  | ✓ | ✓ |
| Professional Etiquettes |  | ✓ | ✓ |
