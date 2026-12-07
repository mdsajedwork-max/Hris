## ADDED Requirements

### Requirement: Accessible text contrast on silk
All text in the final-stage banner SHALL have a contrast ratio of at least 4.5:1 against the silk background at any point of the animation.

#### Scenario: Text over brightest fold
- **WHEN** the silk shows its brightest fold behind the headline or meta line
- **THEN** the text still meets 4.5:1 contrast

### Requirement: Clear text hierarchy
The final-stage banner SHALL use a larger, bolder headline than the eyebrow and meta line, with the eyebrow and meta line remaining clearly legible.

#### Scenario: Reading order
- **WHEN** the banner is displayed
- **THEN** the headline is the most prominent text, and eyebrow and meta are secondary but readable

### Requirement: Prominent icon
The final-stage banner icon SHALL be a solid light chip with a green icon so it stands out from the background.

#### Scenario: Icon visibility
- **WHEN** the banner is displayed
- **THEN** the icon chip is clearly distinguishable from the silk

### Requirement: Single clear primary action
The final-stage banner SHALL present one visually dominant primary button for the action that closes the case, and any other action SHALL be a clearly secondary outlined button. The headline SHALL state a single goal.

#### Scenario: Primary and secondary
- **WHEN** the banner shows two actions
- **THEN** the primary is a solid light button with strong text, and the secondary is an outlined button without a solid fill
