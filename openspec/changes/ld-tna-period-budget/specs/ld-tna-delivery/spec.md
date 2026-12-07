## MODIFIED Requirements

### Requirement: Delivery report
A Closed cycle SHALL have a **Delivery** tab, after Plan, for the L&D Admin. For each course with approved demand it SHALL show:
- approved (lines HR Approved, Scheduled, Enrolled, Completed or No-show), enrolled (Enrolled, Completed or No-show), completed, no-show and deferred;
- delivered % (completed out of approved);
- man-hours of its batch trainings;
- planned cost (the planned totals of its batches);
- actual cost (the actual totals recorded on its batches, or "Not recorded" while none is), and cost per completed person (actual cost divided by completed);
- average feedback rating and average effectiveness rating.

It SHALL have a totals row. It SHALL export as CSV with one row per course, the same columns, and a planned and an actual column for each expense head.

#### Scenario: Delivered
- **WHEN** a course has 20 approved lines, 15 enrolled in one batch with an actual total of 30,000, and 12 completed
- **THEN** it shows 60% delivered, actual cost 30,000 and 2,500 per completed person

#### Scenario: Export
- **WHEN** HR exports the delivery report
- **THEN** the CSV has one row per course with the columns shown, planned and actual per expense head, and a totals row
