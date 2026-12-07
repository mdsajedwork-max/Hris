## Context

The route `src/routes/offboarding-management/exit-process/+page.svelte` exists but is empty. The surrounding offboarding module is HR-facing (10 SOP steps in `offboardingSteps.ts`, an intake modal asking for employee name and code), so it cannot be reused for an employee landing page. The design system provides `Card` (standard/elevated/inset), `Button` (primary/soft, `lg`), `Badge`, `banner-gradient`, lucide icons, and amber `status-late*` tokens with dark-mode variants.

## Goals / Non-Goals

**Goals:**
- A calm, scannable page: hero, heads-up strip, 7-step roadmap, help footer.
- Copy and steps live in one typed data file.
- Fully token-driven so dark mode works without extra CSS.

**Non-Goals:**
- No resignation form, API, or persistence.
- No link to the 10-step HR case data; the 7 steps are static employee-facing copy.
- No changes to the sidebar, breadcrumb, or HR pages.

## Decisions

- **Static content module (`exitProcessContent.ts`)** over deriving from `STEPS`: the HR catalog is case-specific (route, grade, death/involuntary variants) and uses SOP clause language that would confuse an employee. Trade-off: copy can drift from the SOP, so each step records the SOP step keys it covers.
- **Calm hero (elevated `Card` with `primary-soft` accent) over `banner-gradient`:** the gradient reads celebratory; resigning is a serious but not alarming moment. Alternative stays available as a one-class swap.
- **Warning via amber tokens and copy, not alerts:** a tinted strip with `Info`/`Clock` icons and soft wording. Red styling and banners are avoided to keep the tone friendly.
- **Roadmap layout:** horizontal 7-node track at `lg` and up, vertical dotted-line list below (matches the sidebar tree line motif). "Action from you" uses a neutral/amber `Badge`.
- **CTA with no destination:** a local `$state` toggles an inline "coming soon" notice. Chosen over disabling the button because a disabled primary CTA feels broken. One handler is shared by both CTAs.

## Risks / Trade-offs

- [CTA does nothing real yet] → Clear inline "coming soon" message; the handler is the single swap point when the resignation form lands.
- [Step copy diverges from the HR SOP] → Content file maps each step to SOP step keys for review.
- [Timing claims create expectations] → Use approximate wording only.
