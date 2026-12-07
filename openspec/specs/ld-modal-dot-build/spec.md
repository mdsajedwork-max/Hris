# ld-modal-dot-build Specification

## Purpose
Gives the Course Management modals a signature open and close: the modal builds itself from the brand dot matrix, then its content appears gradually, and it dissolves back into dots when closed.

## Requirements

### Requirement: Opt-in dot build
The shared modal SHALL offer a dot-build reveal that a modal turns on explicitly. Modals that do not turn it on SHALL open and close exactly as before. The Edit lesson, New lesson, module Quiz and Final assessment modals SHALL use it.

#### Scenario: Other modals unchanged
- **WHEN** any other modal in the app opens
- **THEN** it opens with its existing behavior and no dots

### Requirement: Building the modal from dots
On every open, a dot-build modal SHALL play the full build in this order, over about 1.1 seconds:
1. A white dot matrix appears over the modal's area as a front sweeping from its bottom-right corner to its top-left.
2. Behind the front, the dots grow until they merge into a solid shape the size of the modal.
3. The solid shape gives way to the modal's normal surface and border while the backdrop fades in.
4. The modal's header appears, then its content rows appear one after another, each fading in while rising slightly.

The dots SHALL be white in both light and dark mode.

#### Scenario: Opening a lesson
- **WHEN** the user clicks the edit button of a lesson
- **THEN** the matrix builds the modal from its bottom-right corner to its top-left
- **AND** the lesson fields appear one after another once the card has formed

#### Scenario: Every open plays the full build
- **WHEN** the user opens the same modal a second time
- **THEN** the full build plays again

### Requirement: Usable during the build
Escape, the close button and clicks outside the modal (where allowed) SHALL close it at any point during the build. Focus SHALL move into the modal when its content appears.

#### Scenario: Escape mid-build
- **WHEN** the user presses Escape while the dots are still assembling
- **THEN** the modal closes, with the dissolve played from its current state

### Requirement: Dissolving on close
Closing a dot-build modal by Save, Cancel, Escape, the close button or the backdrop SHALL fade its content out and break the card apart into shrinking dots, sweeping from its top-left corner to its bottom-right, in about 0.5 seconds. Only then is the modal removed. A save SHALL take effect immediately; only the visual removal waits.

#### Scenario: Save then dissolve
- **WHEN** the user saves a lesson
- **THEN** the lesson list updates at once and the modal breaks apart into dots before disappearing

### Requirement: Reduced motion
When the system asks for reduced motion, a dot-build modal SHALL open and close with a short fade (about 150 ms) and no dots.

#### Scenario: Reduced motion on
- **WHEN** reduced motion is on and the user opens the Final assessment modal
- **THEN** it fades in without any dot animation
