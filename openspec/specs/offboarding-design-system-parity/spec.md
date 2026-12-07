# offboarding-design-system-parity Specification

## Purpose
Enforces visual design parity, typography calibration, gradient icon tiles, control height normalization, and semantic color token adherence for the Offboarding and Final Settlement module according to the HRIS design system.

## Requirements

### Requirement: KPI Stat Cards Design System Parity
The system SHALL render executive KPI metric cards with standard typography and official icon-tile gradients (`grad-blue`, `grad-orange`, `grad-purple`, `grad-green`) defined in the design system tokens.

#### Scenario: Rendering standard KPI card aesthetics
- **WHEN** user views the offboarding KPI metric cards
- **THEN** each card SHALL render an icon tile using the designated design token gradient with white icon foreground
- **THEN** each card SHALL display a `text-[11px] font-extrabold uppercase tracking-wider text-text-muted` label and a `text-[30px] font-black text-text-primary` numerical metric

#### Scenario: Active KPI selection ring appearance
- **WHEN** a KPI card is selected as an active filter
- **THEN** the card SHALL display an active selection ring and an active filter chip with reset control without visual distortion or overflow

### Requirement: Directory Toolbar Height and Style Normalization
The Separation Directory toolbar controls SHALL conform to the standard design system control height of `h-9` (36px).

#### Scenario: Normalizing toolbar control heights
- **WHEN** user inspects the directory filter toolbar
- **THEN** the search input, department blocker select dropdown, and business unit toggle group SHALL share an identical `h-9` height and aligned vertical baseline

### Requirement: Net Settlement Banner Theme Parity
The Net Settlement summary banner in the top-sheet calculation panel SHALL harmonize with both light and dark application themes.

#### Scenario: Rendering Net Settlement Banner in Light Mode
- **WHEN** the application is in Light Mode
- **THEN** the Net Settlement banner SHALL render with a brand gradient or an elevated surface container with emerald accent indicators, ensuring balanced contrast against adjacent clearance cards without pitch-black void styling

#### Scenario: Rendering Net Settlement Banner in Dark Mode
- **WHEN** the application is in Dark Mode
- **THEN** the Net Settlement banner SHALL render with deep surface styling and high-contrast emerald currency values

### Requirement: Semantic Status Color and Badge Adherence
Department clearances, settlement line items, and directory status badges SHALL strictly utilize design system semantic color tokens.

#### Scenario: Departmental Recoveries and Deductions styling
- **WHEN** settlement line items represent recoveries or deductions
- **THEN** amount text and indicator badges SHALL utilize the `--status-absent` and `--status-absent-bg` design system tokens rather than ad-hoc color utilities
