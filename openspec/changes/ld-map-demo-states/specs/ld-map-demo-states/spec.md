## Purpose

Lets anyone reviewing the L&D module open any step of the mind map straight into its screen and state, with mock data, instead of walking the flow by hand.

## ADDED Requirements

### Requirement: Open a step's screen
A mind-map shape that stands for a page, section or flow step SHALL have a target (address and role). Picking it SHALL show **Open this screen**, which switches to that role and opens the address.

#### Scenario: Open a page
- **WHEN** the user picks "Enrollment" on the map and clicks Open this screen
- **THEN** the app acts as an L&D Admin and opens the Enrollment page

### Requirement: Demo states
A target MAY name a demo state. Opening it SHALL seed the mock data that state needs for the acting person (enrolling them where needed) after any dev reload reset, so the screen shows in that state.

#### Scenario: Must-pass quiz failed
- **WHEN** the user opens "No: retry, Next stays locked"
- **THEN** the Excel course's first lesson opens on its quiz, best score 50%, and Next is locked

#### Scenario: Assignment returned
- **WHEN** the user opens the returned-assignment state
- **THEN** the assignment shows Returned with the trainer's feedback and Resubmit

#### Scenario: Final test out of attempts
- **WHEN** the user opens the out-of-attempts state
- **THEN** the final test page shows no attempts left

### Requirement: Directed lines and cross-flow links
Lines between shapes SHALL end in an arrowhead pointing to the next step. Where a step hands over to another page, panel or role (a learner's join request reaching the admin's Enrollment Requests, a handed-in assignment reaching the trainer's Submissions, an opened TNA cycle reaching the learner's MDP), the map SHALL draw a dashed, labelled arrow between the two shapes when both are shown, and the details card SHALL list the shape's links in both directions with **Show** to open and centre the other end.

#### Scenario: Join request crosses to the admin
- **WHEN** the user picks "Request to join"
- **THEN** the card lists "Leads to: Approve or reject (Manage › Enrollment)", and Show opens that branch and centres it with a dashed arrow from the request

#### Scenario: Arrowheads
- **WHEN** any branch is open
- **THEN** each line ends in an arrowhead at the child shape

### Requirement: Hint at a closed link end
When the picked shape has a hand-over whose other end is inside a closed branch, the nearest shown shape above that end SHALL get a soft shadow, with a faint shadow line from the picked shape to it, so the user knows which shape to open.

#### Scenario: Other end closed
- **WHEN** the user picks "Request to join" while Manage › Enrollment is closed
- **THEN** the Manage shape is shaded, with a shadow line to it, until it is opened down to "Approve or reject"
