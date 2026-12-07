# theme-scoping Specification

## Purpose
Governs the scoping and activation of theme styles to guarantee that dark mode utilities and color overrides apply strictly when dark mode is explicitly active on the document root element.

## Requirements

### Requirement: Theme mode styling follows document root class
The application SHALL apply dark mode styles, colors, and utility classes exclusively when the root document element has the `.dark` CSS class, and SHALL NOT activate dark mode utilities solely based on operating system media queries.

#### Scenario: User in light mode on dark-mode operating system
- **WHEN** the user selects Light Mode in the application while their operating system or browser prefers dark mode
- **THEN** all UI surfaces, inputs, cards, borders, and progress bars SHALL render using light theme color tokens without any dark-mode background or border overrides

#### Scenario: User toggles to dark mode
- **WHEN** the user selects Dark Mode in the application
- **THEN** the root document element receives the `.dark` class and the UI SHALL render using the complete dark theme surface and accent palette

### Requirement: KPI stat cards maintain clean visual state when active
The application SHALL display active and filtered KPI stat cards with clear, readable accent borders and subtle non-murky background tints in both light and dark themes.

#### Scenario: Pending clearances card selected in light mode
- **WHEN** the user filters or selects the Pending Clearances KPI card while in Light Mode
- **THEN** the card SHALL display an amber ring/border and a clean, high-contrast light amber tint without dirty brown or dark slate discoloration

#### Scenario: Pending clearances card selected in dark mode
- **WHEN** the user filters or selects the Pending Clearances KPI card while in Dark Mode
- **THEN** the card SHALL display an amber ring/border with an intentional dark surface tint matching the dark theme design system

### Requirement: Micro-progress bar tracks remain theme compliant
The application SHALL render progress bar tracks with subtle, low-contrast neutral gray in light mode and dark neutral slate in dark mode.

#### Scenario: Clearance progress in separation directory in light mode
- **WHEN** a separation record's clearance progress bar is rendered in Light Mode
- **THEN** the track background SHALL be soft light slate (slate-200) and the filled progress bar SHALL clearly stand out without a heavy black background track
