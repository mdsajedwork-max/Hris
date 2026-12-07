# app-shell-layout Specification

## Purpose
Provides a pixel-accurate 1:1 replication of the enterprise HRIS application shell layout, comprising an expandable accordion sidebar with search and user card, alongside a header with dynamic breadcrumbs, theme toggles, and color accent presets.

## Requirements

### Requirement: Left Sidebar Accordion Navigation
The application shell SHALL render a left sidebar featuring the brand header, menu search input, multi-level accordion navigation tree, and a pinned bottom user profile widget.

#### Scenario: Navigating top-level and accordion menus
- **WHEN** user clicks an accordion category header such as "Self Service" or "Leave & Movement"
- **THEN** the child navigation items expand or collapse with smooth chevron rotation, while the currently active route retains its highlighted soft blue pill styling.

#### Scenario: Searching sidebar menu items
- **WHEN** user types into the "Search menus..." input in the sidebar
- **THEN** the navigation tree filters visible items in real time to match the entered query.

#### Scenario: Sidebar responsive collapse
- **WHEN** user clicks the hamburger toggle button in the header or sidebar
- **THEN** the sidebar width transitions to a compact icon-only mode with tooltips for icon navigation.

### Requirement: Pinned User Profile Widget
The sidebar SHALL display a persistent user card pinned to the bottom containing user avatar, user name, role badge, and job unit info.

#### Scenario: Viewing user profile widget
- **WHEN** the sidebar is rendered in expanded view
- **THEN** it displays the circular avatar, "Md Sajed", an uppercase blue pill badge "EMPLOYEE", and subtitle "AVL - NL".

### Requirement: Top Bar Header with Dynamic Breadcrumbs
The top bar SHALL provide breadcrumb navigation reflecting the active route with home and folder icons, followed by utility controls.

#### Scenario: Rendering breadcrumbs for sub-routes
- **WHEN** user navigates to a nested path such as `/tada/apply` or `/attendance`
- **THEN** the header displays `🏠 Dashboard › 📁 [Section] › 📁 [Page]` with a blue folder icon and bold blue text for the active page.

### Requirement: Theme Accent Color Selector
The top bar SHALL provide a theme accent picker dropdown enabling users to switch between the 8 brand accent color presets.

#### Scenario: Selecting an accent color
- **WHEN** user selects a color preset (e.g. "Emerald" or "Purple") from the accent picker dropdown
- **THEN** the primary color variables (`--primary`, `--primary-strong`, `--primary-soft`) dynamically update across all active UI components without reloading the page.

### Requirement: Separate Showcase and Application Routes
The application SHALL isolate the design system component showcase under `/design-system`, reserving root and feature routes for the product shell.

#### Scenario: Accessing the design system library
- **WHEN** user navigates to `/design-system`
- **THEN** the full design system showcase is rendered with its component matrix, distinct from the real application pages.
