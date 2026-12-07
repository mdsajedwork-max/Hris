# role-desk-shell Specification

## Purpose
Defines the shared desk page frame, the full set of acting roles, the per-role action queue and the sidebar entries that every role screen builds on.

## Requirements

### Requirement: Acting roles
The system SHALL support the acting roles Employee, Supervisor, HR, IT, Accounts, IAC, Head of IAC, CFO and GCPO, selectable from the dev simulator. Switching role SHALL NOT change case data.

#### Scenario: Switch to IAC
- **WHEN** the simulator switches to IAC
- **THEN** the Approval Desk acts as the IAC lane and no case data changes

### Requirement: Shared desk frame
Role screens SHALL be built on one frame providing an interactive hero with headline figures, an amber "Needs you" panel, a row with the month slider, stage or department tabs and optional header actions, a card grid, a case view slot with a back link, and an access refusal for roles that may not use the screen. Team Exits and Exit Desk SHALL use it with no visible change.

#### Scenario: Existing desks unchanged
- **WHEN** Team Exits or Exit Desk is opened after the change
- **THEN** its layout, filters, month slider and actions look and behave as before

### Requirement: One action queue
Each role's waiting items SHALL come from one queue per role, used for the sidebar badge, the amber panel and the card marks, so the three never disagree. A role without queue items SHALL show an empty state.

#### Scenario: Badge matches panel
- **WHEN** three items wait on the IAC lane
- **THEN** the Approval Desk badge shows 3 and the amber panel lists 3

### Requirement: Sidebar entries
Department Desk and Approval Desk SHALL be sub-menus under Off boarding Management beside the existing ones, always visible, each with a badge for the acting role's waiting items and a role gate on the page.

#### Scenario: Wrong role
- **WHEN** an Employee opens the Approval Desk
- **THEN** the page explains which roles can use it and how to switch in the simulator

### Requirement: Month filter and design language
Desks using the frame SHALL offer the month slider as on Exit Desk and SHALL use the offboarding design language: interactive hero, amber panel, merged-border grids, status marks, theme tokens and reduced-motion support.

#### Scenario: Dark theme
- **WHEN** the dark theme is active
- **THEN** every desk using the frame stays legible
