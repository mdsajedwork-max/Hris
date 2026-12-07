## Purpose

Defines the size and decorative dot-matrix corner of the Exit Process hero so it reads as a spacious, calm opening section while keeping its text and call to action fully legible.

## ADDED Requirements

### Requirement: Tall hero
The Exit Process hero SHALL have a minimum height of 700px on desktop viewports and a reduced minimum height on narrow viewports, with its content vertically centered.

#### Scenario: Desktop
- **WHEN** the page is viewed at a desktop width
- **THEN** the hero is at least 700px tall and the heading, reassurance line and "Start Exit Process" button are vertically centered

#### Scenario: Mobile
- **WHEN** the viewport is phone width
- **THEN** the hero uses a smaller minimum height and content is not clipped

### Requirement: Static dot-matrix corner gradient
The hero SHALL show a dot-matrix gradient anchored to its bottom-right corner, with dots larger and more opaque near the corner and fading to fully transparent by approximately the middle of the hero. The effect MUST NOT animate and MUST NOT cover the full hero.

#### Scenario: Fade extent
- **WHEN** the hero renders
- **THEN** dots are visible in the bottom-right and no dots are visible in the left half or top-left area

#### Scenario: Legibility
- **WHEN** the text column overlaps the faded region on a narrow viewport
- **THEN** heading and button contrast remains unaffected

#### Scenario: Theming
- **WHEN** the theme switches between light and dark
- **THEN** the dots use theme tokens and remain subtle in both

#### Scenario: Accessibility
- **WHEN** assistive technology reads the page
- **THEN** the decoration is ignored and does not intercept pointer events
