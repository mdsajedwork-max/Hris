## MODIFIED Requirements

### Requirement: Setting who can see
HR SHALL be able to view and change a folder's audience directly in the folder's edit panel, without opening another dialog. Each change SHALL be saved to the catalogue draft as soon as it is made.

#### Scenario: Section in the panel
- **WHEN** a folder's edit panel is open
- **THEN** a "Who can see" section shows a plain summary (for example "Upper, Mid · all clusters" or "Everyone"), "N of M people" counting everyone allowed by this folder and all folders above it in the draft, and the levels and clusters as tick boxes

#### Scenario: Tick saves at once
- **WHEN** HR ticks or unticks a level or a cluster
- **THEN** the folder's audience is saved in the draft right away, the summary, count and map marker update, and there is no Save or Cancel step

#### Scenario: Clear to everyone
- **WHEN** HR clicks "Clear: everyone" on a folder that has a limit
- **THEN** every level and cluster is unticked, the summary reads "Everyone", and the action is not offered while nothing is ticked

#### Scenario: Find a cluster
- **WHEN** there are more than 12 clusters and HR types in the cluster search
- **THEN** only clusters whose name matches are listed; ticked clusters stay ticked even when they are filtered out

#### Scenario: Ruled out above
- **WHEN** a folder above limits levels or clusters
- **THEN** the options it rules out are greyed with "Not allowed by" and that folder's name, and cannot be ticked unless already ticked

#### Scenario: Removed level or cluster
- **WHEN** the folder still lists a level or cluster that was deleted
- **THEN** it shows as "Removed level" or "Removed cluster" with a warning, and unticking it removes it from the folder

#### Scenario: Map marker
- **WHEN** a folder has its own limit
- **THEN** it shows a small "limited" marker on the map; folders with no limit of their own show none

#### Scenario: Older data
- **WHEN** folders saved before this change are loaded
- **THEN** they have no limits and are visible to everyone, as before
