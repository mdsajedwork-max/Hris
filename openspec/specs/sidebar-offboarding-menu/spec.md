# sidebar-offboarding-menu Specification

## Purpose
Provides a top-level sidebar navigation entry for Off boarding and Final settlement so enterprise users can access clearance and exit workflows.

## Requirements

### Requirement: Top-Level Menu Navigation Entry
The navigation sidebar SHALL display a top-level menu item labeled "Off boarding and Final settlement" positioned as the third primary menu item directly following the Self Service menu group.

#### Scenario: Displayed in expanded sidebar
- **WHEN** the user views the expanded sidebar navigation
- **THEN** "Off boarding and Final settlement" is visible as a top-level item with an offboarding icon and 8px rounded corners directly below the Self Service group

#### Scenario: Displayed in collapsed sidebar
- **WHEN** the user collapses the sidebar into compact mode
- **THEN** the item displays its icon centered without label text and provides an accessible tooltip showing "Off boarding and Final settlement"

#### Scenario: Active route state
- **WHEN** the current application path matches the offboarding route
- **THEN** the "Off boarding and Final settlement" menu item displays the active highlight styling with a left active indicator bar

### Requirement: Sidebar Search Filter Visibility
The sidebar search input SHALL include "Off boarding and Final settlement" in search match evaluations.

#### Scenario: Matching search query
- **WHEN** the user enters a search term matching "off", "board", or "settlement"
- **THEN** the "Off boarding and Final settlement" menu item remains visible in the filtered navigation list

#### Scenario: Non-matching search query
- **WHEN** the user enters a search term that does not match "Off boarding and Final settlement"
- **THEN** the menu item is hidden from view
