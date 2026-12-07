## Why

The demo guide (`ld-demo-guide`) only speaks English, while many viewers are more at home in Bangla. Its changes between steps are also instant: the spotlight and bubble jump from place to place, and action steps give no sign that something happened. A guide that can be read in Bangla and moves with smooth, slightly bouncy micro-interactions is easier to follow and feels finished in a demo.

## What Changes

- **Bangla for the guide bubble.**
  - An **EN | বাং** toggle sits in the bubble header and in the dev simulator's Guide row.
  - It switches every piece of guide text live, without restarting: step titles and texts, act names, role labels and role-switch cards, the buttons (Next, Back, Skip, Finish and each action's label) and the step counter, which uses Bangla digits.
  - The choice is remembered in the browser. The default is English.
  - Only the guide bubble is translated; the screens behind it stay in English.
  - Names, course titles, and the terms MDP and TNA stay as they are.
  - Messages from actions that fail (rare) stay in English.
- **A Bangla font for the bubble:** Noto Sans Bengali, loaded with the existing Google Fonts link and used only when the bubble is in Bangla. The bubble is marked `lang="bn"`.
- **Micro-interactions with a subtle bounce:**
  - **Spotlight:** glides and resizes between targets on a spring with a small overshoot, and a soft blue glow pulses once when it lands.
  - **Bubble:** follows on the same spring, and on each step pops in (scale and fade with a slight rise). Its title and text crossfade with a small slide.
  - **Role-switch cards:** enter with a stronger pop and a role badge that springs in.
  - **Blue button:**
    - lifts on hover and squishes when pressed;
    - on an action step it shows a spinner, then a check mark that pops for about 400 ms before moving on;
    - if the action fails, the bubble gives a short shake.
  - **Progress:** a bar at the top of the bubble fills on a spring, and eight act dots light up as acts are reached.
  - **Language toggle:** its pill slides between EN and বাং.
  - **Start and end:** the dim fades in at start. At the end, the bubble shrinks towards the dev simulator corner as the dim fades out.
  - **Reduced motion:** when the system asks for reduced motion, springs and pops become instant and only plain fades remain.

**Defaults:**
- The bounce is subtle (small overshoot, about 450 ms settle), suited to an HR product.
- I draft the Bangla text, to be proofread by HR.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `ld-demo-guide`: adds the guide's language toggle and Bangla text, and the guide's motion and micro-interactions, including reduced motion. Existing requirements are unchanged.

## Impact

- **Data:**
  - `guide/steps.ts`: every text becomes `{ en, bn }` (titles, texts, action labels, act names, role labels and cards);
  - `guide/guide.svelte.ts`: `lang` (persisted under `ld-guide-lang`), `setLang`, and a short `done` state after an action for the check mark;
  - a small `guide/i18n.ts` for UI strings (Next, Back, Skip, Finish, "Step n of N") and Bangla digits.
- **UI:**
  - `guide/GuideOverlay.svelte`: the toggle, progress bar, act dots, `svelte/motion` `Spring` for the spotlight and bubble, transitions for text and cards, button states, shake, and reduced motion;
  - `LdDevSimulator.svelte`: the language toggle beside Play guide;
  - `src/app.html`: Noto Sans Bengali added to the existing Google Fonts link.
- No new dependencies (Svelte's own `svelte/motion` and `svelte/transition`).
- **Ordering:** after `ld-demo-guide`.
