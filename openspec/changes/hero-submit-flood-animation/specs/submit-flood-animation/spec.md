## Purpose

Defines the submit-time hero animation that confirms a resignation request was sent, using a ripple that floods the hero with colour, and the success state it settles into.

## ADDED Requirements

### Requirement: Animation on submit
Pressing Submit on the final step, when valid, SHALL start the hero sequence; the same sequence SHALL play on resubmitting after a fix request.

#### Scenario: Valid submit
- **WHEN** the user presses Submit with a valid signature and consent
- **THEN** the request is created and the hero animation starts

#### Scenario: Invalid submit
- **WHEN** validation fails
- **THEN** the animation does not play and the errors are shown

### Requirement: Corner-to-corner ripple fill
The animation SHALL start at the bottom-right corner and travel to the top-left corner; dots behind the wave front SHALL grow until they overlap and cover the hero, turning its background blue.

#### Scenario: Front travel
- **WHEN** the animation is midway
- **THEN** dots near the bottom-right are enlarged and merged while dots near the top-left are still small

#### Scenario: Fully covered
- **WHEN** the front has reached the top-left
- **THEN** the hero is solid blue with no visible gaps

### Requirement: Text inversion
Hero text and controls SHALL switch to a light colour smoothly as the front passes, remaining readable at every moment.

#### Scenario: Contrast
- **WHEN** the hero is blue
- **THEN** all hero text is light with sufficient contrast

### Requirement: Success state
After a short hold, the hero background SHALL cross-fade from blue to a success green and show "Request submitted" (or "Request updated" on resubmit), the reference number and a "Track my request" button that opens the tracker. The page MUST NOT redirect automatically.

#### Scenario: Settled
- **WHEN** the animation completes
- **THEN** the hero is green with the confirmation text, reference number and the Track my request button

#### Scenario: Track
- **WHEN** the user activates Track my request
- **THEN** the tracker opens

### Requirement: Green contrast
The success background SHALL be dark enough that its large text meets large-text contrast, with small text set in a heavier weight.

#### Scenario: Readability
- **WHEN** the hero is in the success state
- **THEN** the heading, reference line and button remain legible

### Requirement: Reduced motion
When the user prefers reduced motion, the wave and cross-fades SHALL be skipped and the hero SHALL switch directly to the green success state.

#### Scenario: Reduced motion
- **WHEN** reduced motion is preferred and the user submits
- **THEN** the hero shows the success state without animation

### Requirement: One-time and non-blocking
The sequence SHALL play once per submit, disable the Submit button while running to prevent double submission, and be announced to assistive technology through a status message.

#### Scenario: Double press
- **WHEN** the user presses Submit repeatedly during the animation
- **THEN** only one request is created

#### Scenario: Screen reader
- **WHEN** the request is submitted
- **THEN** a status message announces that the request was submitted
