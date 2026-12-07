## Purpose
Defines the silk-cloth background of the final-stage offboarding banner so it reads as smooth, slowly moving fabric while keeping banner text legible.

## ADDED Requirements

### Requirement: Shaded silk-cloth background
The final-stage banner SHALL display a green background that looks like smooth silk cloth, with soft folds and sheen that flow slowly, rendered behind the content.

#### Scenario: Silk appearance
- **WHEN** the Disbursed banner is shown
- **THEN** the green background shows soft flowing folds with light and shadow variation rather than flat bands or a uniform colour

#### Scenario: Gentle and slow
- **WHEN** the silk animates
- **THEN** motion is slow and low-contrast, and the darkest fold remains close enough to the base green that white text stays readable

### Requirement: Safe rendering
The silk background SHALL NOT block interaction, SHALL degrade gracefully, and SHALL limit resource use.

#### Scenario: No pointer interception
- **WHEN** the user hovers or clicks banner buttons
- **THEN** the canvas does not intercept pointer events

#### Scenario: Reduced motion
- **WHEN** the system requests reduced motion
- **THEN** a single static silk frame is shown and no animation runs

#### Scenario: WebGL unavailable
- **WHEN** WebGL cannot be initialised
- **THEN** the banner shows the plain green background with no error

#### Scenario: Not visible
- **WHEN** the tab is hidden or the banner is off-screen
- **THEN** the render loop is paused
