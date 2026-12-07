## ADDED Requirements

### Requirement: Guide language
The guide bubble SHALL offer a language toggle, **EN | বাং**, in its header. The dev simulator SHALL offer the same toggle beside Play guide. Switching SHALL change, at once and without restarting or moving step, every piece of guide text:
- step titles and texts;
- act names, role labels, and the role-switch cards;
- Next, Back, Skip, Finish and each action's button label;
- the step counter, which SHALL use Bangla digits in Bangla ("ধাপ ৪ / ২৮").

Employee names, course titles, and the terms MDP and TNA SHALL stay as they are. Messages from an action that fails MAY stay in English. The screens behind the guide SHALL NOT change language.

The chosen language SHALL be remembered in the browser and used the next time the guide plays; the default SHALL be English. In Bangla, the bubble SHALL be marked as Bangla and set in a Bangla typeface.

#### Scenario: Switch mid-guide
- **WHEN** the guide is on step 12 in English and the user picks বাং
- **THEN** step 12's title, text, buttons and counter show in Bangla, and the guide stays on step 12

#### Scenario: Remembered
- **WHEN** the user chose বাং, finished the guide, and later presses Play guide
- **THEN** the guide starts in Bangla

#### Scenario: Only the bubble
- **WHEN** the guide is in Bangla on the TNA page
- **THEN** the page itself is still in English

### Requirement: Guide motion
The guide SHALL move with smooth, subtly bouncy micro-interactions:
- **Spotlight:**
  - between steps it SHALL glide and resize to the new target on a spring that slightly overshoots and settles within about half a second;
  - a soft blue glow SHALL pulse once when it lands.
- **Bubble:**
  - it SHALL follow the spotlight on the same kind of spring;
  - on each new step it SHALL pop in (growing slightly from smaller, fading in and rising a few pixels);
  - its title and text SHALL crossfade with a small slide;
  - role-switch cards SHALL pop in more strongly, with their role badge springing in.
- **Blue button:**
  - it SHALL lift slightly on hover and squish slightly when pressed;
  - on an action step it SHALL show a spinner while the action runs, then a check mark that pops for about 400 ms before the next step;
  - if the action fails, the bubble SHALL shake briefly and show the message.
- **Progress:** a progress bar at the top of the bubble SHALL fill on a spring. Eight act dots SHALL show the acts, lighting up as each is reached.
- **Language toggle:** the selected language's pill SHALL slide to it.
- **Start and end:** the dim SHALL fade in when the guide starts. When it ends, the bubble SHALL shrink towards the bottom-right corner (the dev simulator) while the dim fades out.

When the system asks for reduced motion, springs, pops, shakes and slides SHALL become instant, keeping only plain fades.

#### Scenario: Moving between targets
- **WHEN** the guide goes from the section switch to the stage stepper
- **THEN** the spotlight glides and resizes to the stepper with a slight overshoot, the glow pulses once, and the bubble follows and its new text slides in

#### Scenario: An action step
- **WHEN** the user presses "Close the cycle"
- **THEN** the button shows a spinner, then a check mark pops, and the next step follows

#### Scenario: Reduced motion
- **WHEN** the system's reduce-motion setting is on
- **THEN** the spotlight and bubble move to each step at once, with no bounce
