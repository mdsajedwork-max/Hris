# document-templates Specification

## Purpose
Lets the System Admin edit the wording of the documents the workflow produces, with placeholders filled from the case.

## Requirements

### Requirement: Editable templates
The admin SHALL be able to edit the text of the acceptance letter, release letter, clearance certificate and experience certificate, each with a list of allowed placeholders (employee name, designation, department, last working day, reference, date).

#### Scenario: Edit
- **WHEN** the admin changes the release letter wording and saves
- **THEN** new downloads use the new wording

### Requirement: Placeholder validation
Saving SHALL be blocked if a template uses an unknown placeholder or is empty, with the offending placeholder named.

#### Scenario: Unknown placeholder
- **WHEN** a template contains {salary}
- **THEN** saving is blocked and {salary} is named as unknown

### Requirement: Preview
Each template SHALL show a preview with sample values filled in, without using any real case.

#### Scenario: Preview
- **WHEN** the admin edits a template
- **THEN** the preview shows the text with sample name and dates

### Requirement: Used by closure documents
The clearance certificate, release letter and experience certificate downloads SHALL use the saved templates, filling placeholders from the case.

#### Scenario: Download
- **WHEN** an employee downloads the release letter
- **THEN** the text follows the saved template with their name and last working day
