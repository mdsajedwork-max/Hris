## Purpose
Defines how the offboarding stage banner looks and behaves once a case is fully disbursed, so the completion state is visually distinct and remains readable.

## ADDED Requirements

### Requirement: Solid green full-bleed final banner
When the active stage is the final "Lifecycle Complete (Disbursed)" stage, the banner SHALL render with a solid green background, span the full width of the content canvas with no side margin, and have no rounded corners.

#### Scenario: Disbursed case
- **WHEN** an offboarding case with status Disbursed is displayed
- **THEN** the banner background is solid green, touches both horizontal edges of the content canvas, and has square corners

#### Scenario: Non-final stage
- **WHEN** the active stage is any stage before the final one
- **THEN** the banner keeps its existing stage colour, inset margins and rounded corners

### Requirement: Subtle silk-wave background animation
The final-stage banner SHALL show a slow, smooth, low-contrast light wave moving across the green background, positioned behind the content, that does not reduce text legibility or draw attention away from the content.

#### Scenario: Animation visible but calm
- **WHEN** the final-stage banner is displayed
- **THEN** soft lighter-green wave bands drift slowly (cycle of tens of seconds) behind the text without flashing or abrupt motion

#### Scenario: Reduced motion
- **WHEN** the user's system requests reduced motion
- **THEN** the wave animation does not run and the banner shows a static green background

#### Scenario: Interaction unaffected
- **WHEN** the user hovers or clicks buttons in the banner
- **THEN** the animated layers do not intercept pointer events

### Requirement: Readable content on green
Text, icons, status pill and buttons in the final-stage banner SHALL use light colours with sufficient contrast against the green background.

#### Scenario: Final banner content
- **WHEN** the final-stage banner is displayed
- **THEN** title, owner, message, pill and both action buttons are legible against the green background in light and dark themes
