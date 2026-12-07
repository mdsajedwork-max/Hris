## Purpose
Keeps the desk frame's left panel from taking too much screen on smaller laptops while leaving wide-screen layouts as they are.

## ADDED Requirements

### Requirement: Responsive panel width
The left side panel of the shared desk frame SHALL be narrower on smaller laptop screens and widen as the viewport grows.

#### Scenario: Small laptop
- **WHEN** the viewport is between 1024px and 1279px wide
- **THEN** the left panel is 240px wide

#### Scenario: Standard laptop
- **WHEN** the viewport is between 1280px and 1535px wide
- **THEN** the left panel is 288px wide

#### Scenario: Large screen
- **WHEN** the viewport is 1536px or wider
- **THEN** the left panel is 320px wide, as before

#### Scenario: Below the desktop breakpoint
- **WHEN** the viewport is narrower than 1024px
- **THEN** the panel is not a side column and stacks above the content as before

### Requirement: Readable content at the narrow width
The panel's content SHALL stay readable at 240px by using smaller horizontal padding below the `xl` breakpoint.

#### Scenario: Narrow panel padding
- **WHEN** the panel is 240px wide
- **THEN** its horizontal padding is reduced and its titles and items wrap rather than overflow or truncate unexpectedly

### Requirement: Shared behaviour
The responsive width SHALL apply to every page that uses the shared desk frame without per-page changes.

#### Scenario: Any desk page
- **WHEN** any page built on the desk frame is shown on a small laptop
- **THEN** its left panel uses the narrower width
