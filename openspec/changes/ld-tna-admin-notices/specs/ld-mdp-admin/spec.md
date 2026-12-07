## MODIFIED Requirements

### Requirement: MDPs tab
A published or closed cycle SHALL have an **MDPs** view (Collect stage). It SHALL list one row per employee eligible for the cycle (businesses and levels), whether or not they have an MDP, with staff ID, name, designation, department, cluster, level, business, supervisor, status ("Not started" when there is no MDP) and number of trainings. Details SHALL come from the MDP's record once submitted, and from the employee master otherwise. The tab SHALL show the **MDP count**: how many rows match the filters. The rows SHALL be shown 25 at a time. **Reload** SHALL re-read the stored data and keep the filters and page.

#### Scenario: Count
- **WHEN** HR opens the MDPs tab of the sample cycle
- **THEN** every eligible employee is listed, and the count equals the number of rows

#### Scenario: Not started
- **WHEN** an eligible employee has no MDP
- **THEN** their row shows "Not started" and no trainings

#### Scenario: Reload
- **WHEN** HR presses Reload after an MDP changed in another tab
- **THEN** the list shows the change and the filters stay as they were

### Requirement: Filters
The MDPs tab SHALL filter by business, department, cluster, level, status (including **Escalated**: Pending Supervisor past the cycle's escalation days), category (rows with at least one line in it), training title (rows with a line on that course or Additional title), and supervisor, and search by name or staff ID. Filters SHALL combine, the count SHALL follow them, and "Clear all" SHALL remove them.

#### Scenario: Combine
- **WHEN** HR picks business Foods and status Pending HR
- **THEN** only Foods employees whose MDP is Pending HR are listed, and the count says how many

#### Scenario: By training
- **WHEN** HR picks the training "Excel Essentials – Basic Level"
- **THEN** only employees with a line on that course are listed

#### Scenario: Escalated
- **WHEN** HR picks the status Escalated
- **THEN** only MDPs waiting with the supervisor past the cycle's escalation days are listed
