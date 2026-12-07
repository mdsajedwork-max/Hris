## Purpose
Keeps every page's left amber panel from taking too much screen on smaller laptops, with the width defined in one place so all menus and sub-menus match.

## ADDED Requirements

### Requirement: One shared panel width
The width of the left side panel SHALL come from a single shared value, not from per-page numbers.

#### Scenario: Any page with the side panel
- **WHEN** any page that shows the amber side panel is displayed at desktop width
- **THEN** its panel width follows the shared value, whether or not the page uses the shared desk frame

#### Scenario: Changing the width
- **WHEN** the shared value is changed
- **THEN** every page's side panel width changes with it without editing the pages

### Requirement: Responsive panel width
The side panel SHALL be narrower on smaller laptop screens and widen as the viewport grows.

#### Scenario: Small laptop
- **WHEN** the viewport is between 1024px and 1279px wide
- **THEN** the side panel is 240px wide

#### Scenario: Standard laptop
- **WHEN** the viewport is between 1280px and 1535px wide
- **THEN** the side panel is 288px wide

#### Scenario: Large screen
- **WHEN** the viewport is 1536px or wider
- **THEN** the side panel is 320px wide, as before

#### Scenario: Below the desktop breakpoint
- **WHEN** the viewport is narrower than 1024px
- **THEN** the panel is not a side column and stacks above the content as before

### Requirement: Wide Appraisal layout
The Appraisal frame's wide variant, which shows the side panel only from the largest breakpoint, SHALL keep doing so and use the shared width there.

#### Scenario: Wide variant
- **WHEN** the wide Appraisal layout is displayed at 1536px or wider
- **THEN** its side panel is 320px wide and below that it stacks above the content

### Requirement: Readable at the narrow width
Panel content SHALL stay readable at 240px by using reduced horizontal padding below the `xl` breakpoint.

#### Scenario: Narrow panel padding
- **WHEN** the panel is 240px wide
- **THEN** titles and items wrap rather than overflow
