# ld-demo-guide Specification

## Purpose
A guided walk-through of the whole TNA loop for demos. It plays over the real L&D screens, switches roles as it goes, does each step for real on the sample data, and puts everything back when it ends.

## Requirements

### Requirement: Spotlight and bubble
While the guide runs, the whole screen SHALL be dimmed except the step's target, which SHALL stay in full colour with a blue ring and SHALL stay visible (scrolled into view). A **white bubble with black text** SHALL sit next to the target. It SHALL show the act and "step n of N", a title, an explanation of what is happening and what to do, **Back**, **Skip** and a **blue primary button**. A step without a target SHALL show the bubble centred. The page under the dim SHALL not take clicks while the guide runs. When the target moves or the window resizes, the spotlight and bubble SHALL follow it. On screens narrower than 640 px, the bubble SHALL dock at the bottom.

#### Scenario: A step with a target
- **WHEN** the guide shows the stage stepper step
- **THEN** the screen is dim, the stepper is in full colour with a blue ring, and the white bubble beside it explains the four stages with a blue Next button

#### Scenario: A step without a target
- **WHEN** the guide shows the welcome step
- **THEN** the bubble is centred on the dimmed screen

### Requirement: Controls
The blue button SHALL go to the next step; on the last step it SHALL read "Finish". Back SHALL go to the previous step, without undoing an action already done. Skip, and the Esc key, SHALL end the guide. The right and left arrow keys SHALL go to the next and previous step. Focus SHALL move into the bubble and stay there while the guide runs, and the bubble SHALL be announced to screen readers as a dialog.

#### Scenario: Keyboard
- **WHEN** the guide is on step 5 and the user presses the right arrow, then Esc
- **THEN** step 6 shows, and then the guide ends

### Requirement: The walk-through
The guide SHALL play the TNA loop in acts. Each act acts as a role, and its steps open the screens they explain:
1. **HR admin:** the Training Needs Analysis menu item, Master data (Levels, Clusters, Course lister), the cycle dropdown, the stage stepper, Setup with its pre-check panel.
2. **Employee:** My MDP: the profile, choosing trainings by category and the rules, submitting.
3. **Supervisor:** Team MDPs: the waiting MDP, deciding each training, sending to HR.
4. **HR admin:** Collect › HR review, approving (the MDP is locked), then closing the cycle in Setup.
5. **HR admin:** Plan › Calendar and the budget, Plan › Plan, adding a batch (priority and waitlist), the training created from it.
6. **Employee:** My MDP showing the training Enrolled.
7. **HR admin:** Participants: marking attendance, then Deliver › Delivery showing the line Completed.
8. **Closing:** what needs time to pass (no-shows and the single re-batch, feedback, the supervisor's review 30 days after completion), and how to replay the guide.

Each act change SHALL first show a centred card naming the role and person it is about to act as. The guide SHALL then switch the dev simulator's role and acting person and open the act's first screen.

The employee SHALL be the first sample employee with a Draft MDP in the published cycle and a valid supervisor, and the supervisor SHALL be theirs. If a step's target is not on the screen within 2 seconds of opening it, the guide SHALL show that step centred instead of stopping.

#### Scenario: Role switch
- **WHEN** the guide finishes act 1
- **THEN** a card says "Now you are <employee>, an employee", and the next step shows My MDP as that employee

### Requirement: Real actions
On an action step the blue button SHALL name the action and SHALL perform it on the sample data before moving on, so that the following steps show its real result. The actions SHALL be:
- submit the employee's MDP;
- approve every training on it and send it to HR as the supervisor;
- approve it in HR review;
- set the cycle's close date to today and close it;
- add a batch of one of the employee's approved courses;
- create and publish its training with the placed people;
- mark everyone Present at every session.

An action that fails SHALL show its message in the bubble and SHALL stay on the step.

#### Scenario: Submit
- **WHEN** the user presses "Submit <employee>'s MDP" in act 2
- **THEN** the MDP is submitted, and the next step shows it Pending Supervisor

#### Scenario: Completed at the end
- **WHEN** the user presses "Mark everyone present" in act 7
- **THEN** the next step shows the employee's line Completed in the delivery report

### Requirement: Clean up at the end
When the guide ends, by Finish, Skip or Esc, it SHALL reset all L&D sample data as the dev simulator's Reset does, without asking, and SHALL restore the role, acting person and page the user had when it started.

#### Scenario: Skip midway
- **WHEN** the user skips in act 5, after the cycle was closed
- **THEN** the sample cycle is published again with its sample MDPs, and the user is back as the role and person they were, on the page they started from

### Requirement: First visit and replay
The guide SHALL start by itself the first time Learning & Development is opened in a browser, and SHALL remember that it was shown, so it does not start by itself again. The L&D dev simulator SHALL have a **Play guide** button that starts the guide from the first step at any time.

#### Scenario: First visit
- **WHEN** someone opens a Learning & Development page for the first time in this browser
- **THEN** the guide starts at its welcome step

#### Scenario: Replay
- **WHEN** the user presses Play guide in the dev simulator
- **THEN** the guide starts from the first step, even though it was shown before
