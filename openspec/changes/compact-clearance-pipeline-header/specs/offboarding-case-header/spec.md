## Purpose

Defines the compact case header card and tab-rail SOP stepper at the top of the offboarding dossier, so users see who the case is and where it stands without the section looking detached from the page.

## ADDED Requirements

### Requirement: Single surface card
The case header and SOP stepper SHALL be presented together in one flat surface card that matches the visual treatment of the neighbouring dossier cards (surface background, default border, same corner radius). The card SHALL NOT contain nested inner cards.

#### Scenario: Card container
- **WHEN** an offboarding case dossier is displayed
- **THEN** identity, progress and actions appear in a single row inside one bordered surface card on desktop, with a hairline vertical divider before the progress zone

#### Scenario: No nested modules
- **WHEN** the card is displayed
- **THEN** no inner boxed, bordered or shaded sub-panels appear inside it

### Requirement: No capsule shapes
The section SHALL NOT use pill, capsule, chip or rounded-badge shapes for status, steps or actions.

#### Scenario: Quick actions
- **WHEN** the header is displayed
- **THEN** Top-Sheet and Exit Interview appear as borderless icon buttons with tooltips, and the Exit Interview icon carries a small dot showing submitted (green) or pending (amber)

### Requirement: Identity zone
The card SHALL show an initials avatar, the employee name, the employee code, and one muted line with designation, unit and last working day; department and jobstation SHALL be available on hover.

#### Scenario: Identity content
- **WHEN** a case is displayed
- **THEN** the identity zone sits on the left with the name as the strongest text in the zone

### Requirement: Current-stage focus
The progress zone SHALL lead with the current stage name as its most prominent text, followed by a short progress hint and the next stage, above a seven-segment progress bar. The separate overall-status label SHALL NOT be shown.

#### Scenario: Clearance in progress
- **WHEN** the current stage is department clearance
- **THEN** the hint reads "N/M units cleared" and the current segment fills in proportion to cleared units

#### Scenario: Other stage in progress
- **WHEN** another stage is current
- **THEN** the hint reads "Step N of 7" and the current segment is fully primary

#### Scenario: Segment states
- **WHEN** the bar is displayed
- **THEN** completed segments are green, the current segment is primary, upcoming segments are grey, and segments have square ends

#### Scenario: Hover detail
- **WHEN** the user hovers a segment
- **THEN** a tooltip shows the full stage name, owner and date if present, and the progress zone exposes the SOP reference as a tooltip

#### Scenario: All steps complete
- **WHEN** every stage is completed
- **THEN** all segments are green, the headline reads "Settled" in green and no next stage is shown

### Requirement: Compact footprint
The card SHALL stay compact, with a desktop height of about 72px or less, and SHALL NOT cause horizontal page overflow.

#### Scenario: Desktop height
- **WHEN** the card is displayed at desktop width
- **THEN** its total height is about 72px or less

#### Scenario: Narrow screens
- **WHEN** the viewport is narrow
- **THEN** the zones stack vertically, the bar spans the card width and the page does not overflow horizontally
