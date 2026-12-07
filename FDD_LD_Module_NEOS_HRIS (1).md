**NEOSCODER LIMITED**

IT Division, Akij Venture Group

**Functional Design Document**

**Learning & Development (L&D) Module**

**NEOS HRIS**

_Document Reference: NL/HRIS/2026/FDD-02_

# **Document Control**

| **Document Title**     | Functional Design Document – Learning & Development (L&D) Module, NEOS HRIS            |
| ---------------------- | -------------------------------------------------------------------------------------- |
| **Document Reference** | NL/HRIS/2026/FDD-02                                                                    |
| **Prepared By**        | Nafisa Anjum — Senior Executive (Finance Analyst / Project Coordinator / IT Executive) |
| **Department**         | NeosCoder Limited, IT Division, Akij Venture Group                                     |
| **Date**               | 17 September 2026                                                                      |
| **Version**            | 1.1                                                                                    |
| **Status**             | Draft — for review                                                                     |
| **Classification**     | Internal Use Only — Confidential                                                       |
| **Reference Input**    | Comparative Analysis – Pundit vs. Appinion (L&D Module), NL/HRIS/2026/CA-01 (v1.1)     |

## **Revision History**

| **Version** | **Date**    | **Author**   | **Description**                                                                                                                                                                                                                                                        |
| ----------- | ----------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.0         | 17-Sep-2026 | Nafisa Anjum | Initial draft consolidating features from Pundit and Appinion into a single NEOS HRIS L&D module design                                                                                                                                                                |
| 1.1         | 17-Sep-2026 | Nafisa Anjum | Incorporated Appinion's Learner's Panel: Available Courses browsing, standalone Exam tab, employee-initiated Training Requisition, Training Schedule calendar, Leaderboard, Learning KPIs, Knowledge Library favorites, Circular viewing, and learner-facing Gift Shop |

# **1\. Introduction**

## **1.1 Purpose**

This Functional Design Document (FDD) defines the functional requirements for the Learning & Development (L&D) module to be implemented within NEOS HRIS. The design consolidates the feature sets of two reference platforms — Pundit and Appinion — reviewed in the companion Comparative Analysis (NL/HRIS/2026/CA-01) — into a single, unified module rather than replicating either platform individually.

## **1.2 Scope**

In scope: course and content management, course categorization, enrollment/assignment, assessment and examination, certification, physical/instructor-led training, knowledge library, engagement features (circulars, FAQ, quotes, gamified rewards), the employee-facing learning portal, and L&D reporting and analytics — all operating against NEOS HRIS's existing employee, department, designation and organization master data.

Out of scope items are listed in Section 8.

## **1.3 Definitions & Acronyms**

| **Term**  | **Definition**                                                        |
| --------- | --------------------------------------------------------------------- |
| L&D       | Learning & Development                                                |
| LMS       | Learning Management System                                            |
| FDD       | Functional Design Document                                            |
| FR        | Functional Requirement                                                |
| HRIS      | Human Resource Information System (NEOS HRIS)                         |
| Org Admin | Organization-level administrator managing L&D content and assignments |
| ILT       | Instructor-Led Training (physical/in-person training)                 |

## **1.4 References**

- Comparative Analysis – Pundit vs. Appinion (L&D Module), NL/HRIS/2026/CA-01
- NEOS HRIS User Guide, NL/HR/2026/UG-01
- NEOS HRIS Offboarding & Final Settlement / Employee Services FDDs, FDD-01A to FDD-01E

# **2\. Module Overview**

## **2.1 Objectives**

- Provide a single system of record for all structured (course-based), instructor-led, and reference-based learning across the organization
- Support course visibility scoping across organizations/business units within the Akij Venture Group without duplicating employee master data
- Give employees a self-service portal to browse, complete, and track learning, assessments, and certificates
- Give L&D administrators end-to-end control: authoring, categorization, assignment, assessment configuration, certification, and reporting
- Support both e-learning and physical/instructor-led training within one module
- Provide auditable assessment results, certificate activity, and training man-hour reporting for compliance and management review

## **2.2 Module Structure**

- 2.2.1 Course & Content Management
- 2.2.2 Course Categories & Taxonomy
- 2.2.3 Enrollment & Assignment
- 2.2.4 Assessment & Examination
- 2.2.5 Certification Management
- 2.2.6 Instructor-Led / Physical Training Management
- 2.2.7 Knowledge Library
- 2.2.8 Engagement Layer (Circulars, FAQ, Quotes, Gamified Rewards)
- 2.2.9 Employee Self-Service Learning Portal
- 2.2.10 Reporting & Analytics
- 2.2.11 Master Data & Access (uses NEOS HRIS core — no duplicate user/org directory)

# **3\. User Roles & Permissions**

| **Role**                | **Description**                                                            | **Key Permissions**                                                                                                         |
| ----------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| L&D Admin               | Owns the module configuration for one or more organizations/business units | Full access: course/category management, assignment, assessment configuration, certification, reporting, engagement content |
| Trainer / Content Owner | Authors and maintains course and training content                          | Create/edit courses, quizzes, physical training sessions; view own-course reports                                           |
| Facilitator             | Internal or external individual delivering instructor-led sessions         | View assigned sessions, mark attendance                                                                                     |
| People Manager          | Line manager of one or more employees                                      | View direct reports' learning progress, assessment results, and certificates; approve extension requests for their team     |
| Employee / Learner      | End user consuming learning content                                        | Browse catalog, enroll/request enrollment, complete courses & assessments, view own certificates, redeem reward points      |
| System Administrator    | NEOS HRIS platform administrator                                           | Module configuration, master-data mapping, integration and security settings                                                |

# **4\. Functional Requirements**

## **4.1 Course & Content Management**

| **FR ID** | **Requirement**                                                                                                                                                                                                                                                        |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-1.1    | The system shall allow an L&D Admin or Trainer to create a course with: title, code (auto-generated, editable), short description, long description (rich text), banner image, category, sub-category, duration, language, difficulty level, and course serial number. |
| FR-1.2    | The system shall allow a course to be marked as Mandatory or Optional and support flags for: certificate required, feedback mandatory, pre-assessment required, final assessment required.                                                                             |
| FR-1.3    | The system shall allow course visibility to be scoped to: Public (all NEOS HRIS organizations), Selected Organizations, or Private (single organization) — supporting Akij Venture Group's multi-business-unit structure.                                              |
| FR-1.4    | The system shall allow an editable notification email template (subject and body) to be attached to a course, sent automatically on assignment or enrollment.                                                                                                          |
| FR-1.5    | The system shall display an average learner rating on each course based on post-completion feedback.                                                                                                                                                                   |
| FR-1.6    | The system shall maintain a version/last-edited history for each course, showing uploader and last-modified date.                                                                                                                                                      |
| FR-1.7    | The system shall support publishing/unpublishing (draft, published, pending, archived) status for each course.                                                                                                                                                         |

## **4.2 Course Categories & Taxonomy**

| **FR ID** | **Requirement**                                                                                                            |
| --------- | -------------------------------------------------------------------------------------------------------------------------- |
| FR-2.1    | The system shall allow an L&D Admin to create, edit, activate/deactivate, and delete course categories and sub-categories. |
| FR-2.2    | The system shall allow filtering and reporting on courses by category and sub-category.                                    |

## **4.3 Enrollment & Assignment**

| **FR ID** | **Requirement**                                                                                                                                                                                                                                                                                                                                       |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-3.1    | The system shall allow an L&D Admin to directly assign a course to one or more employees, selected via a searchable multi-select employee picker (by name, employee ID, or department).                                                                                                                                                               |
| FR-3.2    | Each assignment shall specify assignment type (Mandatory/Optional), a due date, and optional notes.                                                                                                                                                                                                                                                   |
| FR-3.3    | The system shall allow an employee to self-request enrollment in an optional/public course; the request shall route to an L&D Admin or People Manager for Approve/Reject.                                                                                                                                                                             |
| FR-3.4    | The system shall allow an employee (or their manager, on their behalf) to request an extension to a course batch's time window; the request shall route for approval and record the approver and decision date.                                                                                                                                       |
| FR-3.5    | The system shall allow an employee to request an extension to their final assessment attempt window, routed for approval in the same manner as FR-3.4.                                                                                                                                                                                                |
| FR-3.6    | The system shall allow an employee to submit a Training Requisition — nominating a training topic, a tentative expected date, and a training objective/justification — independent of any existing enrollment. Each requisition shall track a status of Pending or Acknowledged, visible to both the employee and the L&D Admin/People Manager queue. |

## **4.4 Assessment & Examination**

| **FR ID** | **Requirement**                                                                                                                                                                                                                                                                                                                                                                         |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-4.1    | At course-authoring time, the system shall allow configuration of: pre-assessment required (Y/N), final assessment required (Y/N), assessment type (e.g., on completion of all lessons), number of questions, full mark, pass-mark percentage, exam time limit, maximum attempts, whether additional attempts may be requested, and whether correct answers are shown after submission. |
| FR-4.2    | The system shall support a standalone quiz/feedback engine that can be created independent of a course, with types including: general knowledge quiz, question-bank quiz, training evaluation, independent quiz, and feedback form (with configurable thank-you messages for pass and fail outcomes).                                                                                   |
| FR-4.3    | The system shall provide a read-only Assessment Audit & Result Verification screen, scoped per course, allowing authorized reviewers to verify learner answers, confirm grading, and approve publication of final results before they reach the learner record.                                                                                                                         |
| FR-4.4    | The system shall present assessment analytics per course including: total attempts, pass rate, passed/failed counts, correct-vs-incorrect-vs-skipped breakdown, marks distribution, question-difficulty distribution, and attempt-to-attempt comparison.                                                                                                                                |
| FR-4.5    | The system shall produce a Course Assessment Score Report and a Course-wise Report (per employee: attempts, status, start time, completion time), filterable by course and batch, with Excel export.                                                                                                                                                                                    |

## **4.5 Certification Management**

| **FR ID** | **Requirement**                                                                                                                                                                                                             |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-5.1    | Where a course is marked certificate-required, the system shall automatically generate a certificate on successful completion, or route eligible completions to a Pending Certificates queue for manual review and release. |
| FR-5.2    | The system shall maintain an Issued Certificates register, searchable/filterable by certificate number, learner, status, type, and issue-date range.                                                                        |
| FR-5.3    | The system shall track certificate lifecycle events — issued, revoked, reissued, verified, downloaded — and present them in a Certificate Reports dashboard with summary counters and a detailed activity log.              |
| FR-5.4    | The system shall allow a certificate template to be associated with a course or category.                                                                                                                                   |

## **4.6 Instructor-Led / Physical Training Management**

| **FR ID** | **Requirement**                                                                                                                                                                                                                                                                  |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-6.1    | The system shall allow creation of a physical/instructor-led training session with: name, category, training type (in-house or public), target audience, number of sessions, session duration, certification type (certified/non-certified), and a "what you learn" description. |
| FR-6.2    | The system shall maintain a Facilitator directory (internal or external), recording name, designation, contact details, organization, and area of expertise, with an active/inactive status.                                                                                     |
| FR-6.3    | The system shall allow attendance to be recorded per participant per training batch, either individually or via bulk upload from a spreadsheet template.                                                                                                                         |
| FR-6.4    | The system shall produce a Physical Training Report (by month, training, attendee count, internal/external/total training man-hours) and an Individual Training Hour Report filterable by department, designation, and employee.                                                 |

## **4.7 Knowledge Library**

| **FR ID** | **Requirement**                                                                                                                                                                                      |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-7.1    | The system shall allow an L&D Admin to create and manage library categories.                                                                                                                         |
| FR-7.2    | The system shall allow reference material (title, short description, description, image) to be published to the Knowledge Library and targeted to specific departments, categories, or designations. |

## **4.8 Engagement Layer**

| **FR ID** | **Requirement**                                                                                                                                                                                                                                                                                                      |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-8.1    | The system shall allow creation and categorization of circulars/announcements, targeted to specific departments or designations, with an optional related-post link.                                                                                                                                                 |
| FR-8.2    | The system shall allow management of an FAQ list (question, answer, display order, active status) visible to employees within the L&D portal.                                                                                                                                                                        |
| FR-8.3    | The system shall allow management of engagement/motivational quotes for display within the learner portal.                                                                                                                                                                                                           |
| FR-8.4    | The system shall award configurable learning points on course/activity completion, maintain a running points balance per employee, and provide a Gift Product catalog (name, description, stock, points required, image, status) from which employees may submit redemption requests, routed for L&D Admin approval. |
| FR-8.5    | The system shall provide a Leaderboard, filterable by course and batch, ranking learners by score/points with visible rank position, for display in the employee self-service portal.                                                                                                                                |
| FR-8.6    | The system shall provide a Learning KPI widget showing each employee's Current-Year and All-Time learning progress percentage together with total course points earned in each period.                                                                                                                               |

## **4.9 Employee Self-Service Learning Portal**

| **FR ID** | **Requirement**                                                                                                                                                                                                                                                                                                                                                                                                  |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-9.1    | The system shall present a learner Dashboard showing: my courses, active courses, completed courses, certificates earned, overall progress percentage, assessments passed/failed, pending review and pending activities counters, a learning-progress-by-course chart, and an assessment-status chart, together with assigned/ongoing/completed course counts and total virtual and physical training man-hours. |
| FR-9.2    | The dashboard shall include a Continue Learning card that resumes the most recent in-progress course/lesson (showing complete-by date), and an Action Center summarizing outstanding actions (resume course, complete pending lesson, etc.).                                                                                                                                                                     |
| FR-9.3    | The dashboard shall include a chronological Learning Timeline of the employee's learning activity (course started, completed, certificate issued, etc.).                                                                                                                                                                                                                                                         |
| FR-9.4    | The system shall provide a My Learning / My Courses screen where the employee can search and filter their enrolled/assigned courses (All, Mandatory, Optional, In Progress/Ongoing, Completed), sort by source or last-accessed date, and view each course's progress bar, due/complete-by date, and estimated duration, with Resume and View Details actions.                                                   |
| FR-9.5    | The system shall provide an Available Courses screen where the employee can browse and self-request enrollment in courses not yet assigned to them (feeding the enrollment-request workflow at FR-3.3).                                                                                                                                                                                                          |
| FR-9.6    | The system shall provide a learner-facing Exam tab, tabbed by Available / Assigned / Completed and searchable, listing standalone quizzes and course assessments available to the employee.                                                                                                                                                                                                                      |
| FR-9.7    | The system shall provide a Training Schedule calendar view showing the employee's upcoming instructor-led/physical training sessions by date.                                                                                                                                                                                                                                                                    |
| FR-9.8    | The system shall provide a My Certificates / Certificates screen listing the employee's own issued certificates with download access.                                                                                                                                                                                                                                                                            |
| FR-9.9    | The system shall allow an employee to view their own reward-points balance (available, total earned, total redeemed), browse the Gift Shop catalog, and submit redemption requests (per FR-8.4).                                                                                                                                                                                                                 |
| FR-9.10   | The system shall allow an employee to view the per-course/batch Leaderboard (FR-8.5) and their own Learning KPI widget (FR-8.6).                                                                                                                                                                                                                                                                                 |
| FR-9.11   | The system shall allow an employee to browse the Knowledge Library, filter by Favorites vs. All, and mark items as favorite for quick future access.                                                                                                                                                                                                                                                             |
| FR-9.12   | The system shall allow an employee to view circulars/announcements addressed to their department or designation, tabbed by All vs. Circulars.                                                                                                                                                                                                                                                                    |
| FR-9.13   | The system shall allow an employee to submit a Training Requisition (per FR-3.6) and track its status (Pending / Acknowledged) from within the portal.                                                                                                                                                                                                                                                           |

## **4.10 Reporting & Analytics**

| **FR ID** | **Requirement**                                                                                                                                                                                                                                                                                                                                          |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-10.1   | The system shall provide an Enterprise/L&D Analytics dashboard (for Admins) showing headcount, active learners, enrolled learners, average learning percentage, department-wise learning-progress chart, and an organization-wide learning-status snapshot.                                                                                              |
| FR-10.2   | The system shall provide an E-Learning operations dashboard showing course-upload count, published/pending course counts, completed/in-progress learner counts, average attempts, enrolled-employee count, upcoming physical trainings, and total course/training man-hours, with a department-wise man-hour chart.                                      |
| FR-10.3   | The system shall provide a combinable Employee/Course filter panel across employment status, unit, section, department, designation, LMS status, learning status, certificate status, and date range, feeding a detailed Employee Analytics table.                                                                                                       |
| FR-10.4   | The system shall provide the following standalone reports, each exportable to Excel: Employee Performance Report, Course Assessment Score Report, Feedback Report, Physical Training Report, Course-wise Report, Individual Training Hour Report, Course Status Report (assigned/completed/in-progress/not-started per course), and Certificate Reports. |

## **4.11 Master Data & Access**

| **FR ID** | **Requirement**                                                                                                                                                                                             |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-11.1   | The L&D module shall consume employee, department, designation, and organization/business-unit master data directly from NEOS HRIS core rather than maintaining a duplicate user or organization directory. |
| FR-11.2   | The L&D module shall reuse NEOS HRIS's existing organization/geographic hierarchy for reporting and assignment scoping in place of a separate territory-management screen.                                  |
| FR-11.3   | Role-based access control (Section 3) shall be enforced consistently with NEOS HRIS's existing authentication and authorization framework.                                                                  |

# **5\. Key Workflows**

## **5.1 Course Assignment & Completion**

- 1\. L&D Admin creates/publishes a course and configures assessment rules and certificate requirement
- 2\. L&D Admin assigns the course to selected employees (or publishes it for self-enrollment request)
- 3\. Assigned employee is notified via the course's email template and sees the course in My Learning
- 4\. Employee completes lessons and, where required, the pre-assessment and final assessment
- 5\. Results pass through Assessment Audit & Result Verification before being published to the employee's record
- 6\. On successful completion, a certificate is issued automatically or queued for manual release
- 7\. Reward points, if configured, are credited to the employee's balance

## **5.2 Enrollment / Extension Request Approval**

- 1\. Employee submits a course-enrollment request, batch time-extension request, or final-assessment extension request
- 2\. Request appears in the relevant approval queue with requester, course, department, and request date
- 3\. L&D Admin or People Manager approves or rejects; decision and timestamp are recorded
- 4\. Employee is notified of the outcome

## **5.3 Instructor-Led Training Delivery**

- 1\. Trainer schedules a training session/batch and assigns a facilitator
- 2\. Employees are nominated/enrolled into the batch
- 3\. Facilitator or Admin records attendance individually or via bulk upload after the session
- 4\. Attendance and man-hours roll up into the Physical Training and Individual Training Hour reports

## **5.4 Reward Redemption**

- 1\. Employee accumulates points through course/activity completion
- 2\. Employee browses the Gift Product catalog and submits a redemption request
- 3\. L&D Admin approves or rejects the request; approved requests deduct points and update fulfillment status

## **5.5 Employee-Initiated Training Requisition**

- 1\. Employee submits a Training Requisition specifying topic, tentative expected date, and objective
- 2\. Requisition appears with status Pending in the employee's own view and in the L&D Admin/People Manager queue
- 3\. L&D Admin/People Manager reviews the requisition and marks it Acknowledged (optionally converting it into a scheduled training or course assignment)
- 4\. Employee is notified of the status change

# **6\. Non-Functional Requirements**

| **Category** | **Requirement**                                                                                                                                                                              |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Integration  | The module shall integrate with NEOS HRIS core employee, organization, department, and designation master data via internal API rather than a separate data store.                           |
| Security     | Access shall follow role-based permissions per Section 3; assessment results and certificates shall be tamper-evident once verified.                                                         |
| Audit Trail  | All assignment, approval, certificate-issuance, and assessment-verification actions shall be logged with actor, timestamp, and outcome.                                                      |
| Performance  | Dashboards and report exports shall support the full active employee base of Akij Venture Group's constituent organizations without perceptible degradation for typical filter combinations. |
| Usability    | The employee-facing learning portal shall be accessible on desktop and mobile browsers.                                                                                                      |
| Data Export  | All tabular reports shall support Excel/CSV export.                                                                                                                                          |

# **7\. Assumptions & Dependencies**

- NEOS HRIS core (employee, organization, department, designation master data) is available and stable ahead of L&D module build-out
- Feature detail in this FDD is based on the screens and workflows captured in the Pundit and Appinion product walkthroughs reviewed for the Comparative Analysis (NL/HRIS/2026/CA-01, v1.1, including Appinion's Learner's Panel); where a capability was not evidenced for a given platform, it has been included here as a target requirement rather than omitted
- Certificate template design and email/notification infrastructure are assumed to reuse existing NEOS HRIS services
- Final points-to-currency or points-earning rules for the gamification layer are to be confirmed with HR/L&D stakeholders during detailed design

# **8\. Out of Scope**

- Payroll or compensation impact of training completion or certification
- Third-party LMS content marketplace integrations
- Physical inventory/fulfillment logistics for gift-redemption products (assumed handled outside the module once approved)