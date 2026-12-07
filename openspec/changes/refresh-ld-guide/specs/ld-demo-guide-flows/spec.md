## Purpose

Keeps the L&D play guide's employee and supervisor acts accurate for the merged MDP page, so each step opens a screen that exists and highlights something on it.

## ADDED Requirements

### Requirement: Employee acts use the MDP page
The guide's employee acts SHALL open the MDP page (`/learning-development/learn/mdp`). Act 2 SHALL include a step on the Mine tab, before the editor, that highlights the summary (status strip and category rows) and explains the Start or Continue action and "pick N more". The step that explains how an employee is told of the supervisor's decision SHALL open the Mine tab and highlight the "Since you last opened it" box. The act 6 step that shows the person's MDPs SHALL describe the summary, not cards.

#### Scenario: Decision notice step
- **WHEN** the guide reaches the employee-is-told step after the supervisor has decided
- **THEN** it opens the MDP page on Mine and highlights the notice box

#### Scenario: Mine step
- **WHEN** the guide reaches the new act 2 step
- **THEN** the strip and category rows are highlighted on the Mine tab

### Requirement: Supervisor acts use the Team tab
The guide's supervisor steps SHALL open `/learning-development/learn/mdp?tab=team` and refer to the Team tab of the MDP page. The role cards and step texts SHALL NOT name a "Team MDPs" or "My MDP" menu item.

#### Scenario: Supervisor step
- **WHEN** the guide shows the waiting MDPs
- **THEN** the MDP page opens on the Team tab with the waiting list highlighted

### Requirement: Both languages
Every changed or added guide text SHALL exist in English and Bangla, with MDP and TNA kept as they are.

#### Scenario: Bangla
- **WHEN** the guide language is Bangla
- **THEN** the new and reworded steps show Bangla text
