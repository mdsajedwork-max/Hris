## Purpose

Defines how the request activity feed is presented so it matches the visual language of the self-exit module and is quick to scan.

## ADDED Requirements

### Requirement: Merged bordered block
The Activity feed SHALL render as a single bordered block with rounded outer corners and hairline dividers between rows, with no gaps between rows and no rounded corners on individual rows.

#### Scenario: Layout
- **WHEN** the feed has several events
- **THEN** rows sit edge to edge inside one bordered block separated by thin dividers

### Requirement: Day grouping
Events SHALL be grouped by day under quiet labels ("Today", "Yesterday", otherwise the date), newest first within each group.

#### Scenario: Two days
- **WHEN** events exist for today and yesterday
- **THEN** a "Today" group appears above a "Yesterday" group, each newest first

### Requirement: Row anatomy
Each row SHALL show a time or relative-time column in a large faint numeral style, a small icon matching the event kind (step, comment, fix, reply), the event title in primary text, and a muted line naming who caused it.

#### Scenario: Row content
- **WHEN** a row renders
- **THEN** it shows the time, a kind icon, the title and the actor

### Requirement: Unread and fix emphasis
Unread rows SHALL have a thin primary left rule and heavier title text, and fix-request rows SHALL have an amber left rule; emphasis MUST NOT use pill-shaped chips or badges.

#### Scenario: Unread
- **WHEN** a row is unread
- **THEN** it shows a primary left rule and bold title, which clear once the event is read

#### Scenario: Fix request
- **WHEN** a row is a fix request
- **THEN** it shows an amber left rule

### Requirement: Compact expansion
The feed SHALL show the latest five events and offer a "Show earlier activity" control that reveals the remainder, and collapse again on request.

#### Scenario: Long history
- **WHEN** more than five events exist
- **THEN** only the latest five show until the control is used

### Requirement: Motion and theming
New events SHALL ease in at the top unless reduced motion is preferred, and all colours SHALL come from theme tokens so light and dark themes remain legible.

#### Scenario: Reduced motion
- **WHEN** reduced motion is preferred and an event arrives
- **THEN** it appears without animation
