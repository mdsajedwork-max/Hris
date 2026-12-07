## ADDED Requirements

### Requirement: Practice tasks
Some steps SHALL be **tasks** the user does themselves on the real screen. On a task step:

- **Bubble:** it SHALL say "Your turn" and what to do. Its blue button SHALL read "Waiting for you…" and SHALL be disabled until the task is done. A **Show me** link SHALL do the task for the user and move on.
- **Done check:** the task SHALL be done when the sample data shows it, whatever valid choice the user made, not when a particular element is clicked. Once done, the bubble SHALL show a check and the guide SHALL move on by itself shortly after.
- **Clicks:** the spotlighted element and anything it opens, such as a dropdown, SHALL take clicks and typing. A click anywhere else on the page SHALL be blocked, the spotlight SHALL pulse, and the bubble SHALL say "Click inside the highlighted area". The bubble's own controls SHALL keep working.
- **Preparation:** before a task the guide MAY prepare the data the user is not being trained on, such as the rest of the category minimums and the contact details before submitting an MDP.
- **Back:** going back to a task that is already done SHALL show it done, with Next enabled.
- **Keys:** the right arrow SHALL do nothing on a task until it is done.

The tasks SHALL be:
1. HR admin: open the Clusters section.
2. Employee: add one Soft Skills training to the MDP.
3. Employee: add one e-learning course in the Course column.
4. Employee: tick the confirmation and submit the MDP. The guide first fills in the remaining minimums and the contact details.
5. Supervisor: approve the trainings and send the MDP to HR.
6. HR admin: approve each training and then the MDP.
7. HR admin: close the cycle. The guide first sets the close date to today.
8. HR admin: add a batch of the employee's approved course. The guide first fills in the batch form's dates, trainer and venue.
9. HR admin: mark the employee present at every session.

#### Scenario: Doing a task
- **WHEN** the guide asks the employee to add one Soft Skills training and the user picks any Soft Skills training from the dropdown
- **THEN** the bubble shows a check and the guide moves on to the next step

#### Scenario: Clicking outside
- **WHEN** the user clicks the menu while the submit task is showing
- **THEN** nothing happens on the page, the spotlight pulses and the bubble says to click inside the highlighted area

#### Scenario: Show me
- **WHEN** the user presses Show me on the supervisor's task
- **THEN** the guide approves the trainings, sends the MDP to HR and moves on

#### Scenario: Not done yet
- **WHEN** the submit task is showing and the MDP is still Draft
- **THEN** the blue button reads "Waiting for you…" and is disabled, and the right arrow does nothing

### Requirement: Practice score
The guide SHALL count the tasks the user did themselves; a task finished with Show me SHALL NOT count. The last step SHALL show "You did <n> of <N> tasks yourself" above Finish, in the guide's language.

#### Scenario: Score
- **WHEN** the user does every task except the batch, where they press Show me
- **THEN** the last step says "You did 8 of 9 tasks yourself"

## MODIFIED Requirements

### Requirement: Spotlight and bubble
While the guide runs, the whole screen SHALL be dimmed except the step's target, which SHALL stay in full colour with a blue ring and SHALL stay visible (scrolled into view). A **white bubble with black text** SHALL sit next to the target. It SHALL show:
- the act and "step n of N";
- a title and an explanation of what is happening and what to do;
- **Back**, **Skip** and a **blue primary button**.

A step without a target SHALL show the bubble centred. On a tour step the page under the dim SHALL NOT take clicks. On a task step only the spotlighted element and what it opens SHALL take clicks (see Practice tasks). When the target moves or the window resizes, the spotlight and bubble SHALL follow it. On screens narrower than 640 px, the bubble SHALL dock at the bottom.

#### Scenario: A step with a target
- **WHEN** the guide shows the stage stepper step
- **THEN** the screen is dim, the stepper is in full colour with a blue ring, and the white bubble beside it explains the four stages with a blue Next button

#### Scenario: A step without a target
- **WHEN** the guide shows the welcome step
- **THEN** the bubble is centred on the dimmed screen

### Requirement: Real actions
The guide SHALL change the sample data for real so that later steps show real results.

The user SHALL do these as tasks, each with a Show me that does it for them:
- submitting the employee's MDP;
- approving every training on it and sending it to HR as the supervisor;
- approving it in HR review;
- setting the cycle's close date to today and closing it;
- adding a batch of one of the employee's approved courses;
- marking the employee Present at every session.

Creating and publishing the batch's training with the placed people SHALL stay an action step. Its blue button SHALL name the action and SHALL do it before moving on.

An action or Show me that fails SHALL show its message in the bubble and SHALL stay on the step.

#### Scenario: Submit
- **WHEN** the user ticks the confirmation and presses Submit in act 2, or presses Show me
- **THEN** the MDP is submitted, and the next step shows it Pending Supervisor

#### Scenario: Completed at the end
- **WHEN** the employee is marked present at every session in act 7
- **THEN** the next step shows the employee's line Completed in the delivery report
