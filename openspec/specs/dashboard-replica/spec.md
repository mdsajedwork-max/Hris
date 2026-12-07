# dashboard-replica Specification

## Purpose
Provides an executive employee dashboard interface delivering quick-access workforce metrics, interactive attendance heat map tracking, leave entitlement meters, pending requests overview, and annual holiday timelines.

## Requirements

### Requirement: Dashboard renders executive stat metric cards

The dashboard SHALL display four high-level metric cards in a responsive grid across the top of the canvas, representing Work Days, Meals This Month, Leave Balance, and Pending Requests, with colored icon badges and uppercase tracking labels.

#### Scenario: Stat cards initial render
- **WHEN** the user navigates to the root dashboard `/`
- **THEN** the system displays 4 metric cards showing `15` for Work Days, `21` for Meals This Month, `24` with `days available` for Leave Balance, and `0` with `awaiting approval` for Pending Requests.

#### Scenario: Stat cards badge styling
- **WHEN** viewing the stat cards
- **THEN** each card displays a rounded square icon badge with its designated semantic background (Green for Work Days, Blue for Meals, Purple for Leave Balance, Amber for Pending Requests).

### Requirement: Dashboard renders interactive attendance heat map matrix

The dashboard SHALL render an Attendance Heat Map widget displaying a 7-day-wide by 5-row-deep calendar matrix covering the designated monthly cycle (Aug 26 to Sep 25, 2026), including visual status codes and an active indicator for Today.

#### Scenario: Heat map cell rendering
- **WHEN** the attendance heat map is displayed
- **THEN** each cell renders a 3-letter day header and date number with appropriate semantic background colors for Present (Emerald), Late (Amber), Absent (Rose), Leave (Blue), Movement (Purple), Weekend (Slate), Holiday (Teal), or No Data (Grey).

#### Scenario: Current day highlight
- **WHEN** observing the current day (Thu 17)
- **THEN** the cell displays an active highlight ring distinguishing it from past and future dates.

#### Scenario: Status legend display
- **WHEN** viewing the heat map card
- **THEN** a legend displays below the matrix showing color indicator dots for all 8 attendance statuses.

### Requirement: Dashboard renders request summary and quick-access favourites

The dashboard SHALL provide a "My Requests" overview card with an inbox count, background watermark, and link to full requests, along with a dedicated "Favourites" quick-access card.

#### Scenario: My Requests empty counter and navigation
- **WHEN** viewing the My Requests card
- **THEN** the card displays an inset container with count `0`, a faint user silhouette watermark, and an `Open Full Inbox →` action linking to the requests page.

#### Scenario: Favourites card display
- **WHEN** viewing the right sidebar column
- **THEN** the Favourites card displays a centered star badge and a prompt to add pages to favourites.

### Requirement: Dashboard renders categorized leave balance meters

The dashboard SHALL render a "My Leave Balance" card with fractional ratios and visual progress tracks for Casual Leave, Medical Leave, Bereavement/Paternity Leave, and Leave Without Pay (LWP).

#### Scenario: Leave balance meters and counters
- **WHEN** viewing the My Leave Balance card
- **THEN** Casual Leave displays `7/9` with an emerald bar and `Taken: 7` / `Remaining: 2`, Medical Leave displays `12/14` with a rose bar and `Taken: 12` / `Remaining: 2`, Bereavement displays `0/0` with `Taken: 0` / `Remaining: 0`, and LWP displays `0/20` with `Taken: 0` / `Remaining: 20`.

### Requirement: Dashboard renders upcoming holidays timeline

The dashboard SHALL render a "Holidays" card displaying upcoming company and national holidays.

#### Scenario: Holiday entry display
- **WHEN** viewing the Holidays card
- **THEN** the card displays "July Uprising Day" with date `05-Aug-2026`, a calendar icon, and a "National Holiday" badge.
