Each group ends with `npm run check` (0 errors) and a user test; groups can be tested one by one.

## 1. Shared frame (no visual change to offboarding)

- [x] 1.1 `DeskShell`: make `month` optional (render `MonthSlider` only when given), make `tabs` optional, and add optional `heroActions` (passed to `PageHero`) and `selected` (an item id used instead of `?case=`). Verify with `npm run check`, then ask the user to confirm Team Exits, Exit Desk, Department Desk and Approval Desk look unchanged.
- [x] 1.2 `PageHero`: add an optional `actions` snippet rendered under the figures. Verify with `npm run check`; Exit Settings unchanged.
- [x] 1.3 `TimingFilter`: switch to pill tabs (`role="tab"`, `aria-selected`, `rounded-lg`, count in muted text). Verify on Trainings, Course Builder and Overview › Courses.
- [x] 1.4 Add `learn/panelIcon.ts` (Learn action kinds, request kinds and test states to hugeicons) and the cells `learn/CourseCell.svelte`, `TestCell.svelte`, `RequestCell.svelte`, `CertificateCell.svelte` per design D3. Verify with `npm run check`.

## 2. Learner home and courses

- [x] 2.1 Dashboard on `DeskShell`:
  - **Hero:** title "My Learning" with up to 6 figures (assigned, ongoing, completed, certificates, overall %, pending), and Continue Learning as the hero actions with a `GlowCta` Resume or Start.
  - **Amber panel:** the Action Center as `AttentionItem`s.
  - **Content:** the course journey (`CellGrid` of `CourseCell`), then the timeline, the charts and the quote.

  Remove the `StatCard`s. Verify with `npm run check`.
- [x] 2.2 My Courses on `DeskShell`:
  - **Panel:** overdue and due within 7 days.
  - **Tabs:** Mine | Browse as pills.
  - **Below the tabs:** the search, the status filters as pills and the sort.
  - **Lists:** `CellGrid` of `CourseCell` for Mine, and cells with a `GlowCta` "Request to join" for Browse. The Request to join dialog gets `reveal="dots"`.

  Verify with `npm run check`.
- [x] 2.3 Course player on `DeskShell` with `selected`:
  - **Hero:** course title, progress figures (progress %, lessons done, due) and the "My Courses" back link.
  - **Summary panel:** an `AmberPanel` with the outline (pre-test, modules, lessons, quizzes, final test, feedback) and Request more time.
  - **Content:** the lesson, quiz or feedback, unchanged in behaviour.
  - The live-training view uses the same frame, with the sessions as cells.

  ExtensionRequest's dialog gets `reveal="dots"`. Verify with `npm run check`.
- [x] 2.4 Test page on `DeskShell` with `selected`:
  - **Summary panel:** time left, attempts, pass mark, the returned-attempt note, and the extra-attempt request.
  - **Content:** the navigator, the question, and the result and review. Start the test is a `GlowCta`.

  Verify with `npm run check`.
- [x] 2.5 Group check: `npm run check`, then ask the user to test as Employee:
  - the Dashboard, My Courses (both tabs) and the player with a lesson, a quiz and feedback;
  - a timed final test with reload, and the result;
  - and confirm the frame matches the Exit Process page.

## 3. Learner lists

- [x] 3.1 Exams on `DeskShell`: panel of open tests, pill tabs Available / Assigned / Completed, `CellGrid` of `TestCell`. Verify with `npm run check`.
- [x] 3.2 Schedule on `DeskShell`: panel of the next sessions. The calendar card and the upcoming list sit in the content area; the upcoming list becomes cells. Verify with `npm run check`.
- [x] 3.3 Achievements on `DeskShell`:
  - **Hero figures:** points available, earned, certificates, best rank.
  - **Panel:** certificates awaiting release and pending redemptions.
  - **Tabs:** Certificates (`CertificateCell`), Points & rewards (KPI tiles and gift cells with a `GlowCta` Redeem), Leaderboard.
  - The redeem and certificate dialogs get `reveal="dots"`.

  Verify with `npm run check`.
- [x] 3.4 Library on `DeskShell`:
  - **Panel:** notices from the last 14 days.
  - **Tabs:** Library | Notices | FAQ as pills, with All / Favorites and All / Circulars as pills.
  - **Lists:** library items and notices as cells.
  - The item dialog gets `reveal="dots"`.

  Verify with `npm run check`.
- [x] 3.5 My Requests on `DeskShell`:
  - **Panel:** requests waiting for a reply.
  - **Tabs:** pills, with `RequestCell`s.
  - New requisition is a `GlowCta` in the header actions, and its dialog gets `reveal="dots"`.

  Verify with `npm run check`.
- [x] 3.6 Group check: `npm run check`, then ask the user to test Exams, Schedule, Achievements (redeem a gift), Library (favorite, notices, FAQ) and My Requests (new requisition).

## 4. Teach and Engagement

- [x] 4.1 My Teaching on `DeskShell`:
  - **Hero figures:** trainings, learners, completion, rating.
  - **Panel:** courses missing content (`contentErrors`) and results to verify on the trainer's courses.
  - **Grid:** a `CellGrid` of training cells (status, timing, enrolled, completion, score, rating, Content / Analytics links).
  - New training is a `GlowCta`.

  Remove the `StatCard`s and the table. Verify with `npm run check`.
- [x] 4.2 Teaching Analytics on `DeskShell`:
  - **Hero figures:** today's six.
  - **Panel:** `attention()` on the trainer's scoped data.
  - **Tabs:** pills with today's Overview, Courses, Assessments and People content. A per-course drill-down opens through `selected`.

  Verify with `npm run check`.
- [x] 4.3 Engagement on `DeskShell`:
  - **Panel:** pending redemptions and gifts out of stock.
  - **Tabs:** pills.
  - **Redemptions:** a `CellGrid` of cells with `GlowCta` Approve.
  - **Catalogue tabs:** keep their admin tables (design D3), with Add as a `GlowCta`.
  - The editors and the reject dialog get `reveal="dots"`.

  Verify with `npm run check`.
- [x] 4.4 Group check: `npm run check`, then ask the user to test My Teaching and Teaching Analytics as Trainer, and Engagement as Admin (approve and reject a redemption, edit a gift).

## 5. Wrap-up

- [x] 5.1 Delete `learn/PageHead.svelte` and `TrainingCard`'s learner variant once nothing imports them (grep). Confirm no `StatCard` or `rounded-full border px-3 py-1` chip is left under `routes/learning-development` and `components/learning-development`. Verify with `npm run check`.
- [x] 5.2 Final check: `npm run check` (0 errors), then ask the user to walk Learn, Teach and Manage next to Team Exits and Exit Process, and confirm the offboarding screens are unchanged.
