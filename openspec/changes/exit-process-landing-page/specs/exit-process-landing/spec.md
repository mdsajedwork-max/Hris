## Purpose

Defines the employee-facing Exit Process landing page that explains what resigning involves, what the employee will go through, and how to begin. It sets expectations in a friendly, guided tone with a subtle cautionary feel.

## ADDED Requirements

### Requirement: Purpose-led hero with primary CTA
The Exit Process page SHALL open with a hero that states the page's purpose (the employee is here to resign), reassures that nothing is final until submission, and shows a single primary call to action labeled "Start Exit Process".

#### Scenario: Page loads
- **WHEN** an employee opens `/offboarding-management/exit-process`
- **THEN** the hero heading, a one-line reassurance, and the "Start Exit Process" button are visible without scrolling on a desktop viewport

#### Scenario: CTA pressed before the resignation form exists
- **WHEN** the employee activates "Start Exit Process" and no resignation flow is available
- **THEN** the page shows a clear "coming soon" message and does not navigate or submit anything

### Requirement: Subtle heads-up section
The page SHALL present a short "Good to know first" section listing that a notice period applies, that company assets must be returned, and that dues are settled at the end. It SHALL use the design system's amber caution tokens and calm wording, and MUST NOT use error/red styling or alert banners.

#### Scenario: Heads-up displayed
- **WHEN** the employee scrolls past the hero
- **THEN** three concise heads-up items appear in an amber-tinted strip with informational icons

#### Scenario: Dark theme
- **WHEN** the application is in dark mode
- **THEN** the heads-up strip remains legible using the dark-mode amber tokens

### Requirement: Step roadmap
The page SHALL show the exit journey as seven ordered steps: Submit resignation, HR reviews, Hand over work, Return and clear, Settlement prepared, Get paid, Receive release letter. Each step SHALL show its number, title, a one-line description, and who owns it. Steps that require employee action SHALL carry a visible "Action from you" marker; steps handled internally SHALL not.

#### Scenario: Roadmap order
- **WHEN** the roadmap renders
- **THEN** the seven steps appear in the stated order, numbered 1 to 7

#### Scenario: Action steps flagged
- **WHEN** the roadmap renders
- **THEN** only steps requiring employee input (submit, hand over, return and clear) show the "Action from you" marker

#### Scenario: Timing is not over-promised
- **WHEN** a step mentions timing
- **THEN** the wording is approximate or states that it depends on the notice period, never a guaranteed date

### Requirement: Help section and repeat CTA
The page SHALL end with a help section giving an HR contact point and a secondary "Start Exit Process" action that behaves identically to the hero CTA.

#### Scenario: Bottom CTA
- **WHEN** the employee reaches the end of the page and activates the secondary CTA
- **THEN** the same behavior occurs as the hero CTA

### Requirement: Responsive and accessible layout
The page SHALL adapt from a horizontal step track on wide viewports to a vertical list on narrow viewports, use semantic headings in order, and keep all interactive elements keyboard reachable with visible focus.

#### Scenario: Mobile width
- **WHEN** the viewport is narrower than the tablet breakpoint
- **THEN** steps stack vertically and no horizontal scrolling occurs

#### Scenario: Keyboard use
- **WHEN** the user tabs through the page
- **THEN** both CTAs receive a visible focus ring in a logical order
