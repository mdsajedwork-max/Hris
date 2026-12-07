## Purpose

Defines a set of reusable, accessible and theme-aware form controls so forms across the application share one look, API and behaviour instead of each page building its own.

## ADDED Requirements

### Requirement: Consistent control API
Each form control (Textarea, Checkbox, Toggle, RadioGroup, ListInput, ConsentField) SHALL accept a label, helper text, error text and required marker consistently with the existing Input and Select, support `disabled`, and bind its value with `$bindable`.

#### Scenario: Label and error
- **WHEN** a control is given a label and an error
- **THEN** the label is associated with the control and the error text is shown below it and announced to assistive technology

#### Scenario: Disabled
- **WHEN** a control is disabled
- **THEN** it cannot be interacted with and appears visibly muted

### Requirement: FormField wrapper
A FormField component SHALL provide label, helper text, error and required handling around any control passed as content, so custom controls get the same layout.

#### Scenario: Wrapped custom control
- **WHEN** a control is placed inside FormField
- **THEN** the label, helper text and error layout match the built-in controls

### Requirement: ListInput
ListInput SHALL let the user add, edit and remove rows of text (and an optional second column), with an add action and a per-row remove action, and bind the list as its value.

#### Scenario: Add and remove
- **WHEN** the user adds a row, types a value and later removes it
- **THEN** the bound list reflects each change

### Requirement: Toggle and Checkbox semantics
Toggle SHALL expose `role="switch"` with its on/off state, and Checkbox SHALL expose its checked state, both operable by keyboard (Space) with a visible focus ring.

#### Scenario: Keyboard
- **WHEN** the control is focused and the user presses Space
- **THEN** its state changes

### Requirement: Stepper
Stepper SHALL render ordered steps as numbered circles joined by a line that fills as steps are completed, mark the current step, allow navigation to completed steps, and expose `aria-current="step"`.

#### Scenario: Progress
- **WHEN** the current step advances
- **THEN** the connecting line fills up to it and earlier steps show as completed

### Requirement: Theming
All controls SHALL use design-system tokens only so light and dark themes both remain legible, and SHALL NOT use pill-shaped status chips to show state; shape, or text with a small mark, is used instead.

#### Scenario: Dark mode
- **WHEN** the theme is dark
- **THEN** every control remains legible with sufficient contrast
