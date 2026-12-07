## Purpose

Defines the enlarged Exit Process hero and its decorative matrix-style character field in the bottom-right corner, adding visual presence without hurting readability or accessibility.

## ADDED Requirements

### Requirement: Tall hero
The Exit Process hero SHALL have a minimum height of 700px on desktop viewports and a reduced minimum height on small viewports, with its text and CTA remaining fully visible and vertically centered.

#### Scenario: Desktop
- **WHEN** the page is viewed on a desktop viewport
- **THEN** the hero is at least 700px tall and the heading and "Start Exit Process" button are visible

#### Scenario: Mobile
- **WHEN** the viewport is phone width
- **THEN** the hero uses a smaller minimum height so it does not exceed one screen

### Requirement: Corner matrix-glyph field
The hero SHALL display a matrix-style field of character columns anchored to its bottom-right corner, strongest at the corner and fading to fully transparent by about the middle of the hero, so it never covers the full hero or the text block.

#### Scenario: Coverage
- **WHEN** the hero renders
- **THEN** glyphs are visible only in the bottom-right region and are invisible beyond roughly the hero's midpoint

#### Scenario: Readability
- **WHEN** the effect is visible
- **THEN** the heading, description and CTA remain legible and clickable

### Requirement: Calm, accessible motion
The glyph field SHALL animate slowly, SHALL render statically when the user prefers reduced motion, SHALL pause when the hero is not visible, SHALL NOT intercept pointer events, and SHALL be hidden from assistive technology.

#### Scenario: Reduced motion
- **WHEN** the user's system prefers reduced motion
- **THEN** a single static frame is shown with no animation

#### Scenario: Off screen
- **WHEN** the hero scrolls out of view
- **THEN** the animation stops until it is visible again

### Requirement: Theme support
The glyph field SHALL use the design system's primary color at low opacity and remain subtle in both light and dark themes.

#### Scenario: Dark mode
- **WHEN** the app is in dark mode
- **THEN** glyphs are visible but subtle and do not reduce text contrast
