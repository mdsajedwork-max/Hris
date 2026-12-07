## Purpose
Defines the content styling of the final-stage offboarding banner so its goal and primary action are immediately clear against the silk background.

## ADDED Requirements

### Requirement: Illustrated completion icon
The final-stage banner SHALL show a colourful illustrated completion icon instead of a bordered, outlined icon box.

#### Scenario: Icon presentation
- **WHEN** the Disbursed banner is shown
- **THEN** a multi-colour seal illustration with a check mark appears at the left, with no border or outlined container

### Requirement: Modern, legible typography
The headline SHALL use a modern display typeface at a larger, heavier size than the supporting text, and banner text SHALL remain legible over the silk background.

#### Scenario: Headline and supporting text
- **WHEN** the banner is shown
- **THEN** the headline is visibly the largest and boldest text, and the eyebrow and meta text are smaller but clearly readable over the background

### Requirement: Standout call to action
The banner SHALL present one visually dominant primary button and a clearly secondary button, and neither SHALL use an outlined/bordered style.

#### Scenario: Button hierarchy
- **WHEN** the banner shows its two actions
- **THEN** the primary action is a filled, high-contrast, larger button with shadow, and the secondary action is a borderless translucent button with lesser emphasis

#### Scenario: Interaction feedback
- **WHEN** the user hovers over or focuses a button
- **THEN** it shows a visible hover/focus state (lift or brightness change and a focus ring)

### Requirement: Background unchanged
The silk background and green base SHALL NOT be altered by this content restyle.

#### Scenario: Background parity
- **WHEN** the restyled banner is shown
- **THEN** the silk background renders exactly as before
