## 1. Pass 1: links and seeded states

- [x] 1.1 Add `progressStore.put` and `assignmentStore.put` (write a record or submission as given; demo use)
- [x] 1.2 Add `demo.svelte.ts` with the pass-1 scenarios (lesson player on Excel Essentials, final test on Customer Service Excellence, requests, rewards, submissions, enrollment, course editor), each with role and address
- [x] 1.3 Apply `?demo=` in the L&D layout after the dev reload reset (role switch, then seed)
- [x] 1.4 Give every page and section shape on the map a target, and the flow steps their demo state; show **Open this screen** in the details card
- [x] 1.5 `npm run check` clean; ask the user to open several states from the map
- [x] 1.6 Arrowheads on every line (parent to child)
- [x] 1.7 Cross-flow links: data (from, to, label), dashed labelled arrows when both ends show, link badge on shapes, Leads to / Comes from with Show in the details card
- [x] 1.8 Shade the nearest shown shape above a closed hand-over end of the picked shape

## 2. Pass 2 (later)

- [ ] 2.1 MDP and TNA states: no cycle, not started, draft, submitted, returned, with HR, approved, rejected
- [ ] 2.2 Final result pending verification, invitation sent, certificate waiting for release
