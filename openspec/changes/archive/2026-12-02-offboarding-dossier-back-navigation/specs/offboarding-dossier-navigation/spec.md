## Purpose

Provides intuitive, always-accessible navigation for moving between the offboarding separation directory (employee list) and individual employee dossier views, ensuring users can reliably return to the list from any scroll position or input method.

## ADDED Requirements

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
