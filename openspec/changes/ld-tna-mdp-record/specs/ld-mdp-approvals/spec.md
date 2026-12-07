## MODIFIED Requirements

### Requirement: Printable MDP
An Approved MDP SHALL have a print view, opened by the employee, their supervisor or the L&D Admin. It SHALL hold:
- **Employee block, as recorded:** name, staff ID, designation, level, department, cluster, business, location, date of birth, joining date, current position, present-job start date, official email, mobile and qualification.
- **Supervisor block, as recorded:** with email and mobile, and "Manual supervisor" when entered by hand.
- **Trainings:** every training from HR approval onward (HR Approved, Scheduled, Enrolled, Completed or No-show), grouped by category, each with its type and status, with Deferred lines listed separately with their reason.
- **Acknowledgments:** the employee's (name, date and time), the supervisor's send to HR, and HR's approval, each with name, date and time.

It SHALL print cleanly on A4 without the app's menus.

#### Scenario: Print
- **WHEN** the employee opens Print on their Approved MDP
- **THEN** a page with their details, supervisor, trainings by category and the three acknowledgments opens, ready to print

#### Scenario: After batching
- **WHEN** one of the MDP's trainings has been batched and completed
- **THEN** the print still lists it, with status Completed
