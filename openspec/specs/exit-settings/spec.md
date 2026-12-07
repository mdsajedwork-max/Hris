# exit-settings Specification

## Purpose
Defines the System Admin's Exit Settings screen: viewing and changing the business rules the exit workflow runs on, without access to any case.

## Requirements

### Requirement: System Admin only, no case content
Exit Settings SHALL be a sub-menu under Off boarding Management for the System Admin role. It SHALL NOT show or link to any case, employee or settlement data, and other roles SHALL see an explanation of who can use it.

#### Scenario: Other role
- **WHEN** an HR user opens Exit Settings
- **THEN** the page explains it is for the System Admin and shows no settings

#### Scenario: No case data
- **WHEN** the System Admin uses any tab
- **THEN** no case, employee name or amount from a case is displayed

### Requirement: Editable rule groups
Exit Settings SHALL offer tabs for notice rules (days per job type), SLAs (working days per step and clearance, and the handover window), escalation (thresholds and recipients), benefits and settlement (PF and gratuity eligibility, minimum years and factor, basic ratio, shortfall day basis, tax rate), Delegation of Authority and Templates.

#### Scenario: Edit notice days
- **WHEN** the admin sets Permanent notice to 45 days and saves
- **THEN** new resignations for Permanent employees require 45 days

### Requirement: Validation
Each value SHALL be validated before saving (numbers within sensible ranges, required text present), with errors shown beside the field, and invalid input SHALL NOT be saved.

#### Scenario: Negative days
- **WHEN** the admin enters negative notice days
- **THEN** an error is shown and nothing is saved

### Requirement: Restore defaults
Each tab SHALL have a Restore defaults action that returns its values to the shipped defaults after confirmation.

#### Scenario: Restore
- **WHEN** the admin restores the SLA tab
- **THEN** the SLA values equal the shipped defaults

### Requirement: Persistence
Saved settings SHALL persist locally and be applied over the shipped defaults whenever the app loads, so every screen reads the same values.

#### Scenario: Reload
- **WHEN** the page is reloaded after saving
- **THEN** the saved values are still in effect

### Requirement: Pending confirmation list
The amber panel SHALL list every value still marked pending confirmation, with the FRD open issue it belongs to, and SHALL clear an item when the admin marks it confirmed.

#### Scenario: Confirm
- **WHEN** the admin marks the notice rules confirmed
- **THEN** the pending list no longer shows O-1 and the pending note disappears from the employee form

### Requirement: Design consistency
The screen SHALL use the offboarding design language through the shared desk frame (hero, amber panel, tabs, merged-border grids, tokens, reduced motion).

#### Scenario: Dark theme
- **WHEN** the dark theme is active
- **THEN** the screen is legible
