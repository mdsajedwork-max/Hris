## Why

L&D has a needs stage (Training Needs: levels, clusters, catalogue, requests) and a build and deliver stage (courses, trainings, invitations, attendance, certificates), but nothing in between. "Plan a training" in the Requests tab jumps straight into creating a course. HR need an annual training plan: what comes next, how many trainings and courses each Type needs this year, how many employees that covers, and when it runs, so they can track planned against actual through the year.

## What Changes

- **New: the plan slot.** A slot is one planned instructor-led batch, or one course, for one catalogue Type, in one month of a plan year. An instructor-led slot has a number of seats. A Type's plan is its list of slots.
- **New Annual plan tab on Training Needs**, after Requests:
  - a year picker;
  - a month strip of created / planned per month, flagging passed months that still have slots without a training;
  - a paged list of Types, each with its slots, months, people asked, people covered, the gap, and how many slots have trainings;
  - dropdown filters (category, show, sort) and a search.
- **Plan totals:** on this tab, the page header shows the year's totals:
  - trainings and courses planned;
  - seats;
  - people covered of people asked, and as a share of staff;
  - trainings created of slots planned.
- **A Type's plan panel** (side panel):
  - the Type's figures: asked, covered, gap, "N more batches needed", enrolled, completed;
  - **Add to plan**: kind, how many, starting month, seats each, with a live preview of the months and the coverage;
  - its slots, each with **Create training** or its linked training;
  - **Link an existing training** of the Type, and **Unlink**;
  - edit or remove a slot that has no training yet, with Remove kept apart from Save.
- **BREAKING:** in the Requests tab, **"Plan a training" becomes "Plan"**. It opens the Type's plan panel on the Annual plan tab and no longer opens the course form. Types with slots show an "N planned" pill in Requests.
- **Create training from a slot** opens the existing course form with:
  - the slot's kind;
  - the Type's folder and name;
  - the people waiting, earliest tick first, up to the slot's seats (everyone for a course);
  - dates in the slot's month.

  On save, the training is linked to the slot.
- **Ticks:** a tick becomes planned only when a training created from, or linked to, a slot is saved, and only for the people actually in that training (decided). The people in a training are its participants once published, otherwise the people its audience picks.
  - Ticks follow every later save of that training, Add people and approved enrolments.
  - People taken out of a training that hasn't launched get their tick back.
  - This also fixes today's behaviour, where saving marks every tick on the Type as planned, even people removed in the People step.
- **Coverage is calculated, never typed in.**
  - **Courses:** an e-learning slot covers everyone who asked until its training is saved; after that it counts the people placed in it.
  - **Seats:** instructor-led slots cover up to their seats. A slot with a training counts the people actually in it.
  - **No double counting:** people are counted once across Types and batches.
  - **Actuals:** enrolled and completed come from the linked trainings and progress.

**Defaults chosen (recorded as assumptions):**
- The plan year is next year from September onward, otherwise this year.
- Seats default to what closes the gap, or 25.
- A course and batches may share a Type.
- The Requests "N planned" pill counts slots this year and later. Plan opens the year of the Type's next uncreated slot.
- Editing is for admins; trainers can view.
- Ticks have no year, so an open tick counts in every plan year where its Type is planned. A Type's row notes when it's also planned in another year.

**Out of scope:** budget and cost, approval workflow, a title per slot, and a cycle or year on ticks.

## Capabilities

### New Capabilities
- `ld-annual-training-plan`:
  - plan slots per Type and year, and the Annual plan tab;
  - a Type's plan panel, with add, edit, remove, create, link and unlink;
  - the coverage rules, and the plan totals.

### Modified Capabilities
- `ld-training-requests`: "Plan a training from a topic" (now about Types): the action becomes Plan and opens the Type's plan panel. Ticks are marked planned only for people placed in a training created from or linked to a slot. Types with slots show an "N planned" pill.

## Impact

- `src/lib/data/learning-development/requests/types.ts`: `PlanSlot`, `DEFAULT_SEATS`.
- `requests/store.svelte.ts`:
  - `slots` saved under the existing key (missing means none);
  - `addSlots`, `updateSlot`, `removeSlot`, `syncSlotTicks`, `linkSlot`, `unlinkSlot`;
  - `approveEnrol` keeps ticks in step;
  - `markPicksPlanned` goes once the create page uses slots.
- `requests/needs.ts`: pure planning helpers (who is in a training, months, seats, queue, slot people, slot state, slot dates, rows, totals, link target), checked in `training/selfcheck.ts`.
- New `needs/PlanTab.svelte` and `needs/PlanPanel.svelte`.
- `routes/learning-development/needs/+page.svelte`:
  - owns the tab, year and Type as state, mirrored to the address;
  - works out the plan rows once for the header, the tab count and the list;
  - adds the plan tab, with the plan totals in the header on this tab.
- `needs/TypeView.svelte` and `needs/RequestsTab.svelte`: Plan, and the "N planned" pill.
- `create-plan-training/create/+page.svelte`: `?need=slot:<id>` replaces `?need=type:`. It links on the first save, keeps ticks in step on every save, and warns when the Type or kind no longer matches the slot.
- `training/form.svelte.ts`: prefill can set the dates (`window`).
- No new dependencies, and no storage key change.
- **Ordering:** modifies a requirement from `ld-requests-type-picks`, so archive that one (and the changes it depends on) first.
