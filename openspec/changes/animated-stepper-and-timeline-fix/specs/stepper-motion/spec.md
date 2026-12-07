## Purpose

Defines the stacked-circle stepper whose circles gather by state and slide as progress changes, so movement through a process feels meaningful while staying calm and accessible.

## ADDED Requirements

### Requirement: Three-zone layout
The Stepper SHALL place completed steps as overlapping circles at the left edge of its container, upcoming steps as overlapping circles at the right edge, and the current step's circle left-aligned above the step's title, between the two zones.

#### Scenario: Mid-process
- **WHEN** step 3 of 5 is current
- **THEN** circles 1 and 2 are stacked at the left edge, circles 4 and 5 are stacked at the right edge, and circle 3 sits over the step title

#### Scenario: First step
- **WHEN** step 1 is current
- **THEN** no done stack is shown and the current circle sits at the left over the title

### Requirement: Current title
The Stepper SHALL render the current step's title and optional subtitle directly beneath the current circle, and SHALL NOT render a separate label for the current circle.

#### Scenario: Title shown
- **WHEN** the current step changes
- **THEN** the title and subtitle update to that step's

### Requirement: Sliding transitions
When the current step changes, circles SHALL animate between zones: the completed circle slides left into the done stack and the next circle slides from the right stack into the current position, over roughly 450 milliseconds with easing.

#### Scenario: Advance
- **WHEN** the user continues from step 2 to step 3
- **THEN** circle 2 slides into the left stack and circle 3 slides from the right stack to the current position

#### Scenario: Go back
- **WHEN** the user returns from step 3 to step 2
- **THEN** circle 3 slides back to the right stack and circle 2 slides out of the left stack to the current position

### Requirement: Reduced motion
When the user prefers reduced motion, circles SHALL change position without animating.

#### Scenario: Reduced motion
- **WHEN** reduced motion is preferred and the step changes
- **THEN** the circles appear in their new positions immediately

### Requirement: Stack fan-out and selection
Hovering or focusing a stack SHALL spread its circles apart so each is distinguishable and shows its step name; activating a done circle or a reachable circle SHALL select that step through the `onselect` callback.

#### Scenario: Fan out
- **WHEN** the pointer enters the done stack
- **THEN** its circles spread apart and show their step names

#### Scenario: Select
- **WHEN** the user activates a done circle
- **THEN** `onselect` is called with that step's index

### Requirement: Returned state
A step marked as returned SHALL show an amber circle with "!" and amber text for its name wherever it appears.

#### Scenario: Returned
- **WHEN** a step is returned
- **THEN** its circle is amber with "!"

### Requirement: Accessibility
The Stepper SHALL remain an ordered list with the current step marked `aria-current="step"`, every circle SHALL have an accessible name containing its step name and state, and keyboard focus order SHALL follow step order.

#### Scenario: Screen reader
- **WHEN** a stacked circle is focused
- **THEN** its accessible name states the step and whether it is done or upcoming
