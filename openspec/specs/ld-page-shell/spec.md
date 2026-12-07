# ld-page-shell Specification

## Purpose
Keeps every Learning & Development screen in the same visual system as the offboarding flow: one page frame, one way to show what needs the viewer, one way to list items, and the same filters, actions and dialogs.

## Requirements

### Requirement: Shared page frame
Every L&D page in the Learn, Teach and Manage panels SHALL use the offboarding page frame:
- a hero card with the page title, a one-line description and, where the page has them, its headline figures shown as open figures on the hero;
- below the hero, joined to it, a 320px left panel and a content area;
- no separate small page title, and no gradient figure tiles.

#### Scenario: Learn page frame
- **WHEN** the user opens any Learn page (Dashboard, My Courses, Exams, Schedule, Achievements, Library, My Requests)
- **THEN** the page shows the hero card with its figures, and the panel and content area joined below it, as on Team Exits

#### Scenario: Offboarding unchanged
- **WHEN** the user opens any offboarding screen after this change
- **THEN** it looks and behaves as before

### Requirement: Needs-you panel
The left panel of each L&D page SHALL be the amber panel listing what needs the viewer on that page, soonest first, each row with an icon, a title, a detail line and a link to where it is done. When nothing is waiting, it SHALL say so.

The panel content per page SHALL be:

| Page | Panel content |
|---|---|
| Dashboard | the Action Center |
| My Courses | overdue and due-soon courses |
| Exams | tests open now |
| Schedule | the next sessions |
| Achievements | certificates awaiting release and pending redemptions |
| Library | new notices |
| My Requests | requests waiting for a reply |
| My Teaching | courses missing content and results to verify |
| Teaching Analytics | low pass rates and overdue learners |
| Engagement | pending redemptions and out-of-stock gifts |

#### Scenario: Learner actions in the panel
- **WHEN** a learner has an overdue course and a final test open
- **THEN** the Dashboard's left panel lists both, and each opens where it is done

#### Scenario: Nothing waiting
- **WHEN** nothing needs the viewer on a page
- **THEN** the panel shows a single "Nothing waiting" row

### Requirement: Lists as cell grids
Lists of courses, tests, requests, certificates, trainings and engagement items SHALL be shown as merged-border cell grids of cards, not tables. A learner's course cell SHALL show:
- the course name and category;
- a segmented progress bar, one segment per module (or session for live training);
- the status;
- the due line, with days left or overdue.

Dense admin reports that compare many numeric columns (Overview Courses, People and report tables) MAY stay tables.

#### Scenario: Course cell
- **WHEN** a learner opens My Courses
- **THEN** each course is a cell with its segmented progress, status and due line, in a merged-border grid

#### Scenario: Requests as cells
- **WHEN** a learner opens My Requests
- **THEN** each request is a cell with what was asked, the course, its status and the decision

### Requirement: One filter style
Tabs and filters on L&D pages SHALL use the offboarding pill tabs, with the count next to each label. This includes the shared Running / Upcoming / Ended filter. Bordered round chips SHALL NOT be used.

#### Scenario: Timing filter
- **WHEN** the admin opens Trainings
- **THEN** the Running / Upcoming / Ended filter shows as pill tabs with counts

### Requirement: Primary actions and dialogs
The main action of a page or cell SHALL use the glowing call-to-action button used on the offboarding pages, for example:
- Resume
- Start the test
- Redeem
- New training
- New requisition
- Add gift

Secondary actions MAY stay outline buttons. L&D dialogs SHALL open with the dot-matrix reveal used by the existing L&D editors.

#### Scenario: Resume
- **WHEN** a learner sees Continue Learning on the Dashboard
- **THEN** Resume is the glowing call-to-action on the hero

#### Scenario: Dialog reveal
- **WHEN** a learner opens Request more time
- **THEN** the dialog builds in with the dot reveal

### Requirement: Item opens inside the frame
Opening a course in the player, a test, or a trainer's course SHALL keep the page frame:
- the hero shows the item's title and progress;
- the left panel becomes the item's summary, the way Exit Desk shows a case: for the player, the course outline with lesson, quiz and final-test states; for a test, its rules and the attempt state;
- a back link returns to the list;
- the player's existing behaviour (video, resume, quizzes, final test, feedback) is unchanged.

#### Scenario: Player in the frame
- **WHEN** a learner opens a course from My Courses
- **THEN** the hero shows the course title and progress, the left panel shows the outline, the lesson plays on the right, and "My Courses" goes back

#### Scenario: Test in the frame
- **WHEN** a learner starts a final test
- **THEN** the left panel shows the time left, the attempts and the pass mark, and the questions are on the right
