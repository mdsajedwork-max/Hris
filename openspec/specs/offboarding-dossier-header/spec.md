# offboarding-dossier-header Specification

## Purpose
Defines the combined sticky navigation and case header at the top of the offboarding dossier, so the page has one clear head that identifies the case, shows its progress, and stays useful while scrolling.

## Requirements

### Requirement: One visual header card
At rest, the navigation row and the case details SHALL appear as a single card: one continuous border and corner radius, with a hairline divider between the navigation row and the details, and no gap between them. The card SHALL NOT contain nested inner panels or pill, capsule or chip shapes.

#### Scenario: Resting layout
- **WHEN** the dossier is opened and the page is not scrolled
- **THEN** the navigation row (back to directory, case position, Prev/Next) and the case details render as one bordered card with a single divider between them

#### Scenario: No capsule shapes
- **WHEN** the header is displayed
- **THEN** status, progress and actions use no pill, capsule or chip shapes

### Requirement: Header hierarchy
The employee name SHALL be the most prominent text in the header; navigation controls SHALL be visually quieter than the name.

#### Scenario: Case details content
- **WHEN** the header is displayed at rest
- **THEN** it shows an initials avatar, the employee name at about 18px, the employee code, one muted line with designation, unit and last working day, and Top-Sheet and Exit Interview actions with the Exit Interview submitted/pending dot

#### Scenario: Muted navigation
- **WHEN** the header is displayed at rest
- **THEN** the back link, case position and Prev/Next controls use smaller or muted styling than the employee name

### Requirement: Progress ring
Case progress SHALL be shown as a compact circular ring filled by completed stages out of total stages, with the current stage name and the next stage beside it. The segmented progress bar SHALL NOT be shown.

#### Scenario: Stage in progress
- **WHEN** a stage is in progress
- **THEN** the ring shows completed/total in its centre, the current stage name is shown next to it in the primary colour, and the next stage is shown as muted text

#### Scenario: Clearance in progress
- **WHEN** the current stage is department clearance
- **THEN** a muted hint shows "N/M units cleared"

#### Scenario: All stages complete
- **WHEN** every stage is completed
- **THEN** the ring is fully green, the label reads "Settled" in green, and no next stage is shown

#### Scenario: Hover detail
- **WHEN** the user hovers the ring
- **THEN** a tooltip lists the SOP reference and the stages with their status

### Requirement: Sticky behaviour preserved
Only the navigation row SHALL be sticky. The existing stuck detection and full-bleed collapse SHALL be preserved, and becoming stuck SHALL NOT change the sticky row's height or shift page content.

#### Scenario: Scrolling past the header
- **WHEN** the user scrolls so the sentinel leaves the viewport
- **THEN** the navigation row sticks below the top bar as a full-bleed bar with a bottom border, and the case details scroll away with the page

#### Scenario: Case identity while stuck
- **WHEN** the navigation row is stuck
- **THEN** it additionally shows the employee name and a mini progress ring, fading in without changing the row height

#### Scenario: Returning to top
- **WHEN** the user scrolls back so the sentinel is visible
- **THEN** the stuck-only name and mini ring hide and the navigation row rejoins the details as one card

### Requirement: Responsive header
The header SHALL NOT cause horizontal page overflow at any width.

#### Scenario: Narrow screens at rest
- **WHEN** the viewport is narrow
- **THEN** the case details stack (identity, then progress, then actions) inside the same card

#### Scenario: Narrow screens stuck
- **WHEN** the viewport is narrow and the navigation row is stuck
- **THEN** it shows the back control, a truncated employee name and Prev/Next, hiding the case position text and mini ring
