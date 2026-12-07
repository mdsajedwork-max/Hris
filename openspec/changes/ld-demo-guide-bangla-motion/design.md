## Context

The guide (`ld-demo-guide`) is built as follows:
- `guide/steps.ts`: `GuideStep` with `title`, `text` and `action.label`, each a string or a function of the context;
- `ACTS`, `AS_LABEL`, and the role cards in `withCards`;
- `guide/guide.svelte.ts`: the runner;
- `components/learning-development/guide/GuideOverlay.svelte`: the spotlight follows the target with a per-frame rect read, and the bubble is placed below, above or centred.

There is no translation system in the app. `app.html` loads Inter and Plus Jakarta Sans from Google Fonts, and neither has Bangla glyphs. Svelte 5.57 provides `Spring` and `Tween` (`svelte/motion`) and transitions (`svelte/transition`, `svelte/easing`).

## Goals / Non-Goals

**Goals:**
- One text model for both languages, kept next to each step so the two never drift apart.
- Motion built from Svelte's own primitives, in the overlay only.

**Non-Goals:**
- Translating anything outside the guide bubble.
- A general translation system for the app.

## Decisions

### 1. Text model

- `type Lang = 'en' | 'bn'`.
- `type Text = { en: string; bn: string } | ((x: GuideCtx, lang: Lang) => string)`.
- `textOf(t, x, lang)` returns `t[lang]` or calls the function.

Functions are used only where a name is inserted, for example ``(x, l) => l === 'bn' ? `${emp(x)}-এর MDP` : `${emp(x)}’s MDP` ``. `ACTS` and `AS_LABEL` become `Record<…, { en; bn }>`, and so do the `CARD` titles and texts.

`guide/i18n.ts` holds:
- `UI`, the chrome strings: Next / পরবর্তী, Back / পেছনে, Skip / এড়িয়ে যান, Finish / শেষ করুন, New role / নতুন ভূমিকা, "Step {n} of {N}" / "ধাপ {n} / {N}";
- `digits(n, lang)`, which uses `Intl.NumberFormat('bn-BD')` for Bangla.

We chose this over a separate translation file keyed by step id, because steps already live in one list and a missing translation then shows as a type error.

### 2. Language state

- `guide.lang = $state<Lang>(readJson('ld-guide-lang') ?? 'en')`, and `setLang(l)` writes it.
- Both the overlay and the dev simulator use the same `setLang`.
- The overlay root gets `lang={guide.lang}`. In Bangla, the bubble's font stack becomes `'Noto Sans Bengali', Inter, sans-serif`. Latin letters in a Bangla text, such as names and MDP, stay in Inter, because Noto Sans Bengali covers Latin in a style that matches poorly.
- `app.html` adds `&family=Noto+Sans+Bengali:wght@400;600;700` to the existing link.

### 3. Bangla wording (glossary)

The Bangla is plain, spoken office Bangla. English loanwords are used where Bangladesh offices use them, so it reads naturally to HR staff.

```
MDP, TNA, HR, L&D          kept as is
cycle                      সাইকেল        stage        ধাপ / পর্যায়
level / cluster            লেভেল / ক্লাস্টার
employee                   কর্মী          supervisor   সুপারভাইজার
training / course          ট্রেনিং / কোর্স   batch        ব্যাচ
approve / reject           অনুমোদন / বাতিল  submit       জমা দিন
budget                     বাজেট         attendance   উপস্থিতি
no-show                    অনুপস্থিত (No-show)
```

The button labels are short imperatives, for example "সাইকেল বন্ধ করুন" and "ব্যাচ যোগ করুন". Every step keeps the same meaning in both languages; the Bangla is not a word-for-word translation.

### 4. Motion

- **Spotlight and bubble:** `const box = new Spring({ x, y, w, h }, { stiffness: 0.12, damping: 0.55 })`. That gives roughly a 6% overshoot and settles in about 450 ms.
  - The per-frame loop sets `box.target` from the target's rect. Spring targets are cheap, so it doesn't matter that this happens every frame.
  - The first appearance and centred steps use `box.set(v, { instant: true })`.
  - The bubble's `left` and `top` derive from `box.current` using the same placement rules, so it travels with the spotlight.
- **Landing glow:** when the target's rect settles within 1 px of the spring's position, a keyframe pulse plays once: `@keyframes guide-glow` grows an outer `box-shadow` of `color-mix(primary 45%)` from 0 to 12 px and fades it. It re-arms on each step.
- **Step pop:** `{#key guide.index}` wraps the bubble's body.
  - It uses `in:scale={{ start: 0.94, duration: 260, easing: backOut }}` plus `fly={{ y: 6 }}`.
  - Text swaps use `in:fly={{ y: 4, duration: 180 }}` and `out:fade={{ duration: 120 }}`.
  - `{#key guide.lang}` around the title and text gives the crossfade on a language switch.
- **Card pop:** card steps use `start: 0.85` with `elasticOut` capped to a 380 ms duration. The role badge gets `in:scale` with a 120 ms delay.
- **Button:**
  - hover: `-translate-y-px`; press: `active:scale-95`; both with `transition-transform duration-150`.
  - On an action step, `guide.busy` shows a 14 px spinner in the button, then `guide.done` (true for 400 ms) swaps the label for a check icon with `in:scale={{ start: 0.6, easing: backOut }}`, and then the guide advances.
  - `next()` becomes `async`, awaiting `tick()` and a 400 ms timer only when the step had an action.
- **Shake:** when `guide.error` is set, the bubble gets `animate-[guide-shake_300ms]` (keyframes −4, 4, −2, 0 px on x), re-triggered by a counter.
- **Progress:**
  - a 3 px bar at the top edge of the bubble, its width from `new Spring(0, { stiffness: 0.1, damping: 0.6 })` set to `(index + 1) / N`;
  - eight 6 px act dots in the header (done ones `bg-primary`, the current one wider at `w-4` with a `transition-all`).
- **Toggle:** a two-option segmented control with an absolutely positioned pill, `translate-x` set by the language, `transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)]` (back-out).
- **Start and end:**
  - The overlay root gets `in:fade={{ duration: 180 }}`.
  - On end, the bubble's outro is `out:scale` towards the bottom-right: a custom transition that translates towards `(innerWidth - 40, innerHeight - 40)` and scales to 0.2 over 320 ms with `cubicIn`, while the dim does `out:fade`.
  - Svelte runs the outros because `running` turns false inside the same `{#if}`.
- **Reduced motion:**
  - `const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches`. When it's true, every spring call uses `{ instant: true }` and every transition's duration is 0, except the fades (120 ms).
  - The keyframe animations are wrapped in `@media (prefers-reduced-motion: no-preference)`.

## Risks / Trade-offs

- [The Bangla wording may not match HR's house terms] → the glossary above is the single place to adjust, and HR proofreads before any real use.
- [A per-frame spring target can make the spotlight lag behind a fast smooth scroll] → that's intended; the lag reads as the bounce. If it feels sluggish, raising `stiffness` to 0.18 is the only tweak needed.
- [Font loading delay for Bangla] → the existing `display=swap` shows a fallback font until Noto Sans Bengali loads, so there's no blank text.
