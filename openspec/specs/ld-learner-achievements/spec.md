# ld-learner-achievements Specification

## Purpose
Shows a learner what they have earned: their certificates, their points balance and Learning KPI, and where they rank on each course's leaderboard.

## Requirements

### Requirement: My certificates
The Achievements Certificates tab SHALL list the acting person's issued certificates, showing:
- number, course, issue date and status;
- a View action that opens the certificate design;
- a Download action that is recorded as a download event.

Revoked certificates SHALL show as Revoked and cannot be downloaded. Certificates still in the review queue SHALL show as "Awaiting release".

#### Scenario: Download
- **WHEN** the learner downloads a certificate
- **THEN** the certificate opens for printing and the admin certificate report shows a download event

### Requirement: Points and Learning KPI
The Points & rewards tab SHALL show:
- points available, total earned and total redeemed;
- the Learning KPI: current-year and all-time average progress %, and the points earned in each period.

Points earned SHALL be the sum of each completed course's points.

#### Scenario: Points credited
- **WHEN** the learner completes a course worth 100 points
- **THEN** total earned and available each rise by 100

### Requirement: Leaderboard
The Leaderboard tab SHALL rank the learners of a chosen course (one the acting person is enrolled in) by best final-test score, ties broken by earlier completion. It SHALL show the top 10 and the acting person's own rank row, highlighted.

#### Scenario: Own rank
- **WHEN** the learner is 14th in a course
- **THEN** the top 10 are listed and a highlighted row shows "#14 You"
