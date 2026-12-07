# offboarding-dossier-navigation Specification

## Purpose
Provides intuitive, always-accessible navigation for moving between the offboarding separation directory (employee list) and individual employee dossier views, ensuring users can reliably return to the list from any scroll position or input method.

## Requirements

### Requirement: Sticky back button in dossier view

The system SHALL display a persistent back button fixed to the viewport when the user is viewing an employee dossier. This button SHALL remain visible regardless of scroll position within the dossier content.

#### Scenario: Back button visible at top of dossier
- **WHEN** the user opens an employee dossier and is at the top of the page
- **THEN** a back button is visible in the upper-left area of the dossier workspace

#### Scenario: Back button visible after scrolling
- **WHEN** the user scrolls down through the dossier content (clearance matrix, settlement top-sheet, etc.)
- **THEN** the back button remains visible at its fixed position

#### Scenario: Clicking sticky back button returns to directory
- **WHEN** the user clicks the sticky back button
- **THEN** the system returns to the separation directory view and the URL query parameter is cleared

### Requirement: Clickable breadcrumb navigation

The system SHALL make the "Off boarding" segment of the page header breadcrumb clickable when the user is in dossier view. Clicking it SHALL return the user to the separation directory.

#### Scenario: Breadcrumb shows clickable parent in dossier view
- **WHEN** the user is viewing an employee dossier
- **THEN** the breadcrumb displays "Off boarding" as a clickable link (not plain text)

#### Scenario: Clicking breadcrumb parent returns to directory
- **WHEN** the user clicks the "Off boarding" breadcrumb segment
- **THEN** the system returns to the separation directory view

### Requirement: Browser back button support

The system SHALL synchronize the dossier view state to the URL so that the browser back button returns the user from a dossier to the directory view.

#### Scenario: Opening dossier updates URL
- **WHEN** the user opens an employee dossier from the directory
- **THEN** the URL includes a query parameter identifying the dossier (e.g., `?dossier=<enroll>`)

#### Scenario: Browser back closes dossier
- **WHEN** the user opens a dossier and then presses the browser back button
- **THEN** the system returns to the separation directory view and the URL no longer contains the dossier parameter

#### Scenario: Browser forward reopens dossier
- **WHEN** the user navigates back to the directory and then presses the browser forward button
- **THEN** the system reopens the same employee dossier

### Requirement: Floating action button for quick return

The system SHALL display a floating action button (FAB) fixed to the bottom-right corner of the viewport when the user is in dossier view. This button SHALL provide a secondary, always-visible way to return to the directory.

#### Scenario: FAB visible in dossier view
- **WHEN** the user is viewing an employee dossier
- **THEN** a circular floating action button with a back arrow icon is visible in the bottom-right corner

#### Scenario: FAB hidden in directory view
- **WHEN** the user is viewing the separation directory (not a dossier)
- **THEN** the floating action button is not displayed

#### Scenario: Clicking FAB returns to directory
- **WHEN** the user clicks the floating action button
- **THEN** the system returns to the separation directory view

### Requirement: Keyboard shortcut to return to directory

The system SHALL support the Escape key as a keyboard shortcut to return from the dossier view to the directory view.

#### Scenario: Escape key closes dossier
- **WHEN** the user is viewing an employee dossier and presses the Escape key
- **THEN** the system returns to the separation directory view

### Requirement: Sticky bar collapses to full-width when stuck

The system SHALL detect when the dossier action bar reaches the top of the viewport (stuck state) and transition it from a rounded card appearance to a full-width bar. When stuck, the bar SHALL have no rounded corners, no side padding, no shadow, and its background SHALL extend to the viewport edges. A bottom border SHALL remain to separate the bar from content below.

#### Scenario: Bar transitions to full-width when scrolled to top
- **WHEN** the user scrolls the dossier view downward and the action bar reaches the top of the viewport
- **THEN** the bar loses its rounded corners, side padding, and shadow, and its background extends full-width

#### Scenario: Bar returns to card state when scrolled away
- **WHEN** the user scrolls back up so the action bar is no longer at the top of the viewport
- **THEN** the bar restores its rounded corners, side padding, and shadow

#### Scenario: Bottom border remains when stuck
- **WHEN** the bar is in the stuck state
- **THEN** a bottom border is visible separating the bar from the content below

### Requirement: Sticky bar content remains constrained

The system SHALL keep the inner content of the sticky bar (buttons, case counter) within a centered max-width container when the bar is in the stuck state, preventing content from stretching excessively on wide screens.

#### Scenario: Content stays centered on wide screens
- **WHEN** the bar is stuck and the viewport is wider than the max-width container
- **THEN** the buttons and case counter remain within the centered container, not stretched to the viewport edges

### Requirement: Sticky bar transition is animated

The system SHALL animate the transition between the normal card state and the stuck full-width state over 200ms, creating a smooth visual collapse rather than an abrupt change.

#### Scenario: Transition is smooth
- **WHEN** the bar transitions between normal and stuck states
- **THEN** the change is animated over 200ms with an ease timing function

### Requirement: Sticky bar breaks out of main padding when stuck

The system SHALL apply a negative horizontal margin to the sticky bar when it is in the stuck state, counteracting the parent `<main>` element's 18px horizontal padding. This allows the bar's background and border to extend to the edges of the main canvas (sidebar edge → window edge).

#### Scenario: Bar extends to main canvas edges when stuck
- **WHEN** the sticky bar is in the stuck state
- **THEN** the bar's background and border extend to the left edge of the main canvas (sidebar edge) and the right edge of the main canvas (window edge)

#### Scenario: Bar returns to padded state when not stuck
- **WHEN** the sticky bar is not in the stuck state
- **THEN** the bar returns to its normal card appearance with standard padding, inset from the main canvas edges by 18px

#### Scenario: No visible gap between sidebar and bar when stuck
- **WHEN** the sticky bar is in the stuck state
- **THEN** there is no visible gap between the sidebar's right edge and the bar's left edge

#### Scenario: No visible gap between bar and window edge when stuck
- **WHEN** the sticky bar is in the stuck state
- **THEN** there is no visible gap between the bar's right edge and the window edge

### Requirement: Case position and Prev/Next controls on the right side of sticky bar

The system SHALL position the "Case X of Y" indicator and the Prev/Next navigation buttons on the right side of the sticky dossier action bar, separated from the "Return to Directory" button on the left.

#### Scenario: Controls are on the right side
- **WHEN** the user views the sticky dossier action bar
- **THEN** the "Case X of Y" indicator and Prev/Next buttons are positioned on the right side of the bar

#### Scenario: Return to Directory button stays on the left
- **WHEN** the user views the sticky dossier action bar
- **THEN** the "Return to Directory" button remains on the left side of the bar

#### Scenario: Controls are visually separated
- **WHEN** the user views the sticky dossier action bar
- **THEN** there is clear visual separation between the left-side "Return to Directory" button and the right-side case controls
