## Purpose

Defines how submitting the resignation form hands over to the tracker without a page change: the hero persists and animates while the body below it is replaced with a smooth, paper-like motion.

## ADDED Requirements

### Requirement: In-place handover
A valid Submit on the final step SHALL replace the form with the tracker inside the same page and the same hero, without a full navigation or remount of the hero.

#### Scenario: Valid submit
- **WHEN** the user submits a valid request
- **THEN** the hero stays on screen while the form is replaced by the tracker

#### Scenario: Invalid submit
- **WHEN** validation fails
- **THEN** nothing animates and the errors are shown

### Requirement: Choreographed sequence
The handover SHALL follow this order: scroll to top if needed; the form body slides up and fades out under the hero; the hero flood animation runs and its content swaps to the tracker headline while the text is inverted; the tracker body unrolls downward from under the hero; the flood then recedes. The tracker SHALL be interactive once its body has landed, even if the hero is still receding.

#### Scenario: Order
- **WHEN** the handover runs
- **THEN** the form leaves before the tracker body enters, and the tracker body begins entering while the hero is still blue

#### Scenario: Scrolled page
- **WHEN** the user submits while scrolled down
- **THEN** the page smoothly scrolls to the top before the sequence starts

### Requirement: Paper-like entrance
The tracker body SHALL enter by expanding from zero height downward with a slight downward drift and fade, anchored under the hero, using an eased timing of about half a second.

#### Scenario: Entrance
- **WHEN** the tracker body enters
- **THEN** it appears to unroll from beneath the hero without content overlapping the hero text

### Requirement: Double submission guard
After a valid Submit the Submit button SHALL be disabled and further submits ignored until the sequence ends.

#### Scenario: Repeated press
- **WHEN** the user presses Submit repeatedly
- **THEN** only one request is created

### Requirement: History behaviour
After the handover the address SHALL change to the tracker URL by replacing the current history entry, so reloading shows the tracker and Back leaves the flow rather than reopening the form.

#### Scenario: Reload
- **WHEN** the user reloads after the handover
- **THEN** the tracker is shown

#### Scenario: Back
- **WHEN** the user presses Back after the handover
- **THEN** the form is not shown again

### Requirement: Focus and announcement
When the tracker has landed, keyboard focus SHALL move to the tracker heading and an assistive-technology status message SHALL announce that the request was submitted.

#### Scenario: Screen reader
- **WHEN** the handover completes
- **THEN** a status message announces the submission and focus is on the tracker heading

### Requirement: Reduced motion
When reduced motion is preferred, the content SHALL swap instantly with no slide, flood or recede, while still updating the URL, focus and announcement.

#### Scenario: Reduced motion
- **WHEN** reduced motion is preferred and the user submits
- **THEN** the tracker appears immediately

### Requirement: Other navigation unchanged
Moving from the overview to the form and from the tracker to the form (Update request) SHALL keep their existing page navigation.

#### Scenario: Update request
- **WHEN** the user selects Update request in the tracker
- **THEN** the form page opens as before
