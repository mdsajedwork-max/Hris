Order: every task leaves `npm run check` and the self-check green. Each removal takes its consumers and asserts with it. Ticks stay until the Demand tab is moved to MDP lines (section 8).

## 1. Employee master and simulator

- [x] 1.1 In `employees.ts`, add required `business` and `location` to `Employee` with the pure `withPlace` mapper after `withSupervisors` (design 12), and export `BUSINESSES` and `LOCATIONS`. Verify with self-check asserts:
  - every employee has values from those lists;
  - heads and the Finance, HR, IT and L&D staff are Corporate / Head Office;
  - the E1001–E1040 fingerprint assert still passes.
- [x] 1.2 In `role.svelte.ts`, widen `peopleFor('employee')` to the ranked participants followed by every other employee. Verify with a self-check assert that the list contains every employee ID and starts with the old default.

## 2. Remove the annual plan and requisitions

- [x] 2.1 Remove the annual plan with all its consumers, in one task:
  - in `requests/`: `PlanSlot`, `DEFAULT_SEATS`, slots and their add/update/remove methods, `reopen`, `syncSlotTicks`, `linkSlot`, `unlinkSlot` and the `approveEnrol` sync call;
  - in `needs.ts`: the plan helpers and `trainingPeople` (design 7);
  - `needs/PlanTab.svelte` and `needs/PlanPanel.svelte`;
  - on the Training Needs page: the plan tab, hero branch, rows, totals, year and type (`?tab=plan` falls back to the first tab);
  - the planned pill and plan link in `RequestsTab.svelte` and `TypeView.svelte`;
  - the `slot:` path and slot intro on the create page;
  - the plan and slot asserts in `selfcheck.ts`.

  Keep ticks and `TrainingForm`'s generic `prefill`. Verify `npm run check` and the self-check pass.
- [x] 2.2 Remove requisitions with all their consumers:
  - `Requisition`, `requisitions`, `submitRequisition`, `acknowledge`, `markPlanned`;
  - the requisition generators in `simulate.ts` (`seedRequests` / `weekRequests` return inbox items only);
  - `groupDemand` … `resolveNeed`, `suggestedNeeds`, `oldPending` in `needs.ts` (keep `normTopic`);
  - the `req:` / `group:` / `sugg:` paths and `markPlanned` call on the create page;
  - their asserts.

  Then:
  - make My Requests one list of enrollment, extension and extra-attempt requests: no tabs, Requisitions stat, New requisition action or form; "Waiting for L&D" counts inbox items; a line links to My MDP;
  - update the recordings-help copy, FAQ `faq-4`, the layout comment, and the `RequestCell` `about` prop comment;
  - set the requests load guard to `Array.isArray(d.items)`.

  Verify with self-check asserts that `seedRequests` and `weekRequests` are deterministic and return inbox items only. Also verify that `npm run check` passes and that no "requisition" remains in the L&D routes and components.

## 3. Catalogue bridge

- [x] 3.1 Export the subject-to-category rule from `training/types.ts` as `categoryOfSubject` and use it in `trainingStore.addType`. Also export `titleSlug` from `training/seed.ts` for shared use. Verify the existing course-competency asserts still pass, plus new asserts that "physio" maps to Physio, "Sales" to Functional, and that `titleSlug('Power BI / Tableau')` contains no "/".

## 4. Cycle and offering logic (pure)

- [x] 4.1 Add `tna/types.ts` with `TnaCategory`, `CategoryRule`, `Cycle`, `Offering`, `MdpLine`, `MdpSnapshot` and `Mdp` (design 2). Verify `npm run check` passes.
- [x] 4.2 Add `tna/offerings.ts`: `offeringsOf`, `eligibleFor` and `offeringFolders(cycle, lines)` (design 3, 6). Verify with self-check asserts on the sample catalogue:
  - 48 Common and 74 Functional offerings;
  - "Workplace Efficiency & Productivity Improvement" gives 1 Soft and 4 Functional offerings of one course;
  - a hidden Type and an empty level or cluster intersection are skipped;
  - Common offerings get no cluster limit even when their folder has one;
  - an Operator (level null) is eligible for nothing;
  - someone with no cluster gets no Functional offering;
  - a Junior in Sales gets the Soft offerings open to Junior only, all 12 IT and 4 Physio, and Functional offerings of the Sales cluster only;
  - the snapshot ignores a course-lister draft;
  - Additional titles are grouped ignoring case and spaces into slash-free type IDs.
- [x] 4.3 Add `history` to `tna/offerings.ts` (design 11). Verify with self-check asserts:
  - the five-year cutoff, with a completion 5 years and 1 day ago left out;
  - the course match through `typeId`;
  - Public counts as External;
  - competency comes from the subject.
- [x] 4.4 Add `tna/cycle.ts`: `defaultPeriod`, `defaultDates`, `defaultRules`, `isOpen`, `validSupervisor`, `validateCycle` and `precheck` (design 1, 4). Verify with self-check asserts:
  - `defaultPeriod('2026-10-19', [2026-2027])` is 2027-2028, `defaultPeriod('2026-06-10', [])` is 2026-2027 and `defaultPeriod('2026-05-31', [])` is 2025-2026;
  - `defaultDates('2027-2028', '2026-10-19')` is 2027-07-01..2027-07-31, and a period whose July has passed gives today..today + 30;
  - open and close bounds are inclusive;
  - a duplicate period, min > max and close before open are refused with the spec's messages;
  - `validSupervisor` refuses none, self and unknown IDs;
  - the sample pre-check gives Operator × 8, heads E1041–E1046 with no supervisor, and 0 with no cluster;
  - a missing Physio offering for a level is reported as a shortfall.
- [x] 4.5 Add `tna/mdp.ts`: `validateMdp` (V1–V7, Contact, and the draft subset) and `demandLines` (design 5, 6). Verify with self-check asserts, one per rule, including:
  - V5 on a course chosen under Soft and Functional;
  - V6 refusing "N/A" and a 4-character title;
  - V7 refusing self, unknown IDs and a master supervisor pointing to the person;
  - V4 refusing a draft line for a course completed in the last five years;
  - the minimum capped by what can still be chosen: no cluster gives a Functional minimum of 0, and all Physio completed gives a Physio minimum of 0;
  - invalid email and mobile refused on submit but allowed in a draft;
  - the draft subset accepting an incomplete MDP;
  - drafts left out of demand;
  - each demand line carrying the snapshot department and the Additional justification.

## 5. Store and seed

- [x] 5.1 Add `tna/cycles.svelte.ts` (design 9) with cycle methods (create, update, publish, delete) and MDP methods (start, saveDraft, submit, reopen, clearLines). Verify with self-check asserts inside the SSR localStorage stub:
  - publish refused while another cycle is Published and with zero offerings;
  - a Published cycle refuses rule edits but accepts a later close date, and can't be deleted;
  - `startMdp` twice returns the same MDP;
  - submit sets Pending Supervisor and the snapshot, including contact details;
  - reopen returns to Draft;
  - every MDP change is refused once the close date has passed.
- [x] 5.2 Add `tna/seed.ts` with `seedCycle` and `seedMdps` (design 13), porting the `POPULAR` weights. Verify with self-check asserts:
  - the seed is deterministic;
  - one MDP per employee per cycle;
  - no sample MDP for E1041–E1046;
  - 18–24 submitted and 3–8 Draft among the 32;
  - at least 3 submitted MDPs have an Additional line;
  - every submitted sample MDP passes `validateMdp`;
  - no sample line is a course its employee completed in the last five years;
  - every `POPULAR` key is a real Type.
- [x] 5.3 Ensure the cycle store from the L&D layout after `requestStore`, and reset it from `LdDevSimulator`, with the confirm text mentioning cycles and MDPs. Verify `npm run check` passes.

## 6. TNA Cycles page

- [x] 6.1 Add the `tna-cycles` menu entry before Training Needs and add it to `ADMIN_ONLY`. Verify with a self-check assert that `canOpen('trainer', '/learning-development/tna-cycles')` is false and true for admin.
- [x] 6.2 Add `routes/learning-development/tna-cycles/+page.svelte`:
  - PageHero stats and the "Before you publish" AttentionItems for the Published cycle, or else for everyone on the live catalogue, linking to `needs?tab=level` and `?tab=cluster`;
  - the cycle list and "New cycle" (design 10);
  - ensure `groupStore` and the cycle store in `onMount`.

  Verify `npm run check` passes.
- [x] 6.3 Add the cycle editor at `?cycle=<id>` in `components/learning-development/cycles/`:
  - status strip;
  - Basics, Category rules, and Eligibility with headcounts;
  - a Pre-check section from `precheck` for this cycle (unmapped, no supervisor, no cluster, unpublished catalogue edits, Functional subjects with no cluster limit, Common cluster limits, shortfalls);
  - offering counts per category;
  - Save, and Publish confirmed in place;
  - Delete draft set apart behind an inline confirm;
  - field errors from `validateCycle`;
  - read-only rules once Published.

  Verify `npm run check` passes.

## 7. My MDP page

- [x] 7.1 Add the `learn/mdp` menu entry after Dashboard, and `routes/learning-development/learn/mdp/+page.svelte` on `DeskShell`:
  - stats, AttentionItems and MDP cells;
  - Start/Continue (one per cycle);
  - the "opens on", close-date-passed, not-eligible (in check order), unmapped-designation and no-cycle states.

  Verify `npm run check` passes.
- [x] 7.2 Add the MDP item view in `components/learning-development/mdp/`:
  - Your details: period, Level and Cluster tags, editable email, mobile and qualification;
  - Supervisor: from the master, or the manual staff-ID entry when the master's is missing or invalid, with its errors;
  - Training history: first 5, "Show all", certificate link.

  Verify `npm run check` passes.
- [x] 7.3 Add the category sections:
  - counter;
  - chosen list with remove;
  - a search field filtering the add-select;
  - chosen courses left out;
  - "Completed on …" options disabled;
  - hidden at max;
  - the "No more … training is open to you" note;
  - Functional only with a cluster.

  Also add the Additional lines: title, In-house/External and justification, up to the maximum. Verify `npm run check` passes.
- [x] 7.4 Add the summary panel (per-category counters) and the action bar:
  - Save draft and Submit;
  - Clear all, Edit and Withdraw set apart behind an inline confirm;
  - inline errors from `validateMdp`, a problem count and a jump to the first problem;
  - the read-only Pending Supervisor and close-date-passed states.

  Verify `npm run check` passes.
- [x] 7.5 Add the Learn Dashboard reminder ("<period> TNA is open until <date>", linking to My MDP) while the acting person's MDP isn't submitted. Verify `npm run check` passes.

## 8. Demand tab, and ticks removed

- [x] 8.1 Move demand to MDP lines and remove ticks, in one task:
  - retype `pickTree(lines, folders)` to use each line's `e` and `note` (no live lookup, no status check), with `Asker.note`;
  - add `business` and `location` to `PeopleFilter`, `Facet`, `NO_FILTER`, `facetOf` and the facet list in `filterPeople`;
  - delete `TypePick`, `picks`, `tree`, `seedTicks`, `seedPicks` and `POPULAR` from `requests/`;
  - move the store to `ld-requests-v8` with `OLD_KEYS = ['ld-requests-v7']`;
  - move the tree and at-size asserts to demand lines (5,000 people, 25,000 lines, each person counted once per Type, Subject and Category), plus asserts that a snapshot department different from the live one shows in the tree and that `filterPeople` with business Foods keeps only Foods people.

  Verify `npm run check` and the self-check pass.
- [x] 8.2 On the Training Needs page:
  - change the tabs to Levels, Clusters, Course & training lister, Demand (`?tab=demand`); `requests` falls back to the first tab;
  - `mirror()` drops `folder` when leaving Demand;
  - the badge counts Types with demand in the Published cycle;
  - ensure the cycle store.

  Rename `RequestsTab.svelte` to `DemandTab.svelte`, fed from `offeringFolders` and `demandLines` of the Published cycle. Its `urlFor` writes `tab=demand` and no longer touches `year` or `type`. Copy: "submitted", "lines", "No MDP has been submitted in <period> yet", and the no-cycle message linking to TNA Cycles. Verify `npm run check` passes.
- [x] 8.3 In `TypeView.svelte`:
  - take `who`, and the level and cluster labels, from MDP snapshots;
  - add Business and Location breakdowns and filters;
  - show the justification on Additional people rows;
  - change "ticked" to "submitted".

  Verify `npm run check` passes.

## 9. Checks

- [x] 9.1 Run `npm run check` and the self-check (temporary `.selfcheck-run.mjs`, deleted afterwards). Both must pass with no warnings.
- [x] 9.2 Browser check by the user:
  - TNA Cycles shows the sample cycle, the pre-check and the editor, and a new Draft cycle can be created, saved and deleted;
  - My MDP works for an Executive in Sales, a department head (manual supervisor) and an Operator (blocked);
  - Submit, Edit and Withdraw work;
  - the Learn Dashboard shows the reminder;
  - Demand shows submitted lines, with the Additional folder and the new filters;
  - My Requests has no requisitions;
  - the Annual plan tab is gone.
