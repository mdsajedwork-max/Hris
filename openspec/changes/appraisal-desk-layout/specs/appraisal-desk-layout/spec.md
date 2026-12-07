## Purpose

Gives the three Appraisal screens the same visual frame, motion and colour language as the Off-boarding role desks, so both modules look and behave as one product.

## ADDED Requirements

### Requirement: Desk-style frame on every Appraisal screen
My Appraisal, Team Appraisals and Appraisal Admin SHALL each render a hero card at the top. The hero SHALL contain the screen title, a one-line description, a row of headline figures and the interactive dot-matrix corner. Below the hero, an overlapping body SHALL show a "Needs you" panel on the left and the working area on the right. On narrow screens the two columns SHALL stack.

#### Scenario: Hero and panel shown
- **WHEN** a user opens any of the three Appraisal screens
- **THEN** the hero card, the amber "Needs you" panel and the working area all appear, matching the Off-boarding desk layout

#### Scenario: Mobile stacking
- **WHEN** the viewport is narrower than the large breakpoint
- **THEN** the "Needs you" panel appears above the working area, and nothing scrolls horizontally

### Requirement: Per-screen headline figures
Each screen SHALL show figures taken from the current appraisal data. The figures SHALL count up when they change. Any figure that needs attention SHALL use the late or absent tone with a pulsing dot.
- My Appraisal: current stage, topics rated (n of total), days left in the stage, result status
- Team Appraisals: direct reports, waiting for my rating, open concerns, done
- Appraisal Admin: employees in the cycle, pending topic requests, supervisors behind, open concerns

#### Scenario: Pending work highlighted
- **WHEN** a supervisor has direct reports waiting for a rating
- **THEN** the "Waiting for my rating" figure shows that count in the late tone with a pulsing dot

#### Scenario: Reduced motion
- **WHEN** the user prefers reduced motion
- **THEN** the figures appear without counting up, and the dot-matrix and glow effects stay static

### Requirement: "Needs you" panel content
The amber panel SHALL list the items currently waiting on the viewer. Each item SHALL have a title, a detail line and an action that opens the right place on that screen. When nothing is waiting, the panel SHALL say so.

#### Scenario: Employee action
- **WHEN** an employee is in the self-rating stage and has not submitted
- **THEN** the panel shows a self-rating item, and its action opens the Self-rating section

#### Scenario: Admin attention items
- **WHEN** HR opens Appraisal Admin and attention items exist
- **THEN** each item appears in the panel, and the dashboard no longer shows a separate "Needs attention" card

#### Scenario: Nothing waiting
- **WHEN** no items are waiting on the viewer
- **THEN** the panel shows "Nothing needs you right now"

### Requirement: Off-boarding interaction styling
Section and workspace tabs on the Appraisal screens SHALL use the Off-boarding chip style. The main call-to-action on each screen SHALL use the pointer-tracking glow button.

#### Scenario: Chip tab active state
- **WHEN** a tab is selected
- **THEN** it shows the primary-soft pill, matching the Off-boarding desk tabs

### Requirement: Sidebar count badges for Appraisal
Each Appraisal submenu item in the sidebar SHALL show a count badge when work is waiting for that screen. The badge SHALL use the same style as the Off-boarding desk badges. It SHALL be hidden when the count is zero.

#### Scenario: Team badge
- **WHEN** a supervisor has 3 reports waiting for a rating
- **THEN** the "Team Appraisals" item shows a badge reading 3

### Requirement: Behaviour preserved
The restyle SHALL NOT change appraisal data, stage rules, role access or URLs (`?emp=`, `?view=`, `?step=`, `?tab=`).

#### Scenario: Non-HR access
- **WHEN** a non-HR user opens Appraisal Admin
- **THEN** the existing no-access message is shown, in place of the desk frame
