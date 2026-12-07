## Why

The "Exit Process" sub-menu (`/offboarding-management/exit-process`) is an empty page. An employee who wants to resign has no explanation of what the process is, what it involves, or how to begin. A friendly, guided landing page sets expectations (notice period, asset return, dues) before the employee commits, and gives one clear entry point.

## What Changes

- Build the Exit Process page as a static, employee-facing mini landing page with four sections:
  1. **Hero**: purpose statement ("Leaving? We'll guide you through it"), reassurance that nothing is final yet, and a primary **Start Exit Process** CTA.
  2. **Good to know first**: a subtle amber "heads-up" strip with three short items (notice period applies, assets must be returned, dues are settled at the end).
  3. **Your journey**: 7 employee-facing steps (Submit resignation, HR reviews, Hand over work, Return & clear, Settlement prepared, Get paid, Receive release letter), with steps needing employee action flagged.
  4. **Need help**: HR contact card plus a repeat CTA.
- Tone: friendly and guided, with a subtle caution feel carried by amber tokens and copy, not alert banners.
- Page content is driven by a small typed data file so copy can change without touching markup.
- **Assumption:** the CTA has no destination yet (the existing intake modal is HR-facing). It renders as a real, enabled-looking button that shows a "coming soon" state on click until the employee resignation form is built. No other flows are changed.

## Capabilities

### New Capabilities
- `exit-process-landing`: Employee-facing landing page content, structure, and tone for the Exit Process route, including the CTA and the step roadmap.

### Modified Capabilities

## Impact

- `src/routes/offboarding-management/exit-process/+page.svelte` (currently empty)
- New: `src/lib/data/exitProcessContent.ts` (steps and heads-up copy)
- Reuses existing `Card`, `Button`, `Badge` and design tokens; no new dependencies or tokens.
- No changes to the HR offboarding module, sidebar, or breadcrumb.
