// Sample TNA cycle and MDPs (ld-tna-cycle-mdp): the same catalogue, people and day give the same data.
import { addCalendarDays, addWorkingDays, diffDays } from '../../offboardingDates';
import type { Employee } from '../employees';
import { hash, rng } from '../progress/simulate';
import type { Who } from '../training/seenBy';
import type { Category, Course, CourseSource } from '../training/types';
import { defaultRules, validSupervisor } from './cycle';
import { choosable, snapshotFor } from './mdp';
import { offeringsOf } from './offerings';
import { TNA_CATEGORIES, type Cycle, type Mdp, type MdpLine } from './types';

/** How much more often a Type is chosen than an ordinary one, so a few courses clearly lead */
export const POPULAR: Record<string, number> = {
	'type-it-excel-essentials-basic-level': 16,
	'type-soft-professional-etiquettes': 10,
	'type-soft-negotiation-master-class': 8,
	'type-soft-presentation-skills': 8,
	'type-soft-effective-coaching-for-result': 6
};

const ADDITIONAL: { title: string; type: CourseSource; justification: string }[] = [
	{ title: 'Power BI for Sales Reporting', type: 'External', justification: 'Our monthly sales pack is still built by hand in Excel.' },
	{ title: 'Advanced Distributor Management', type: 'In-house', justification: 'I took over three new distributors this year.' },
	{ title: 'Food Safety Internal Auditor', type: 'External', justification: 'The plant needs a certified internal auditor for FSSC.' },
	{ title: 'Business Writing', type: 'In-house', justification: 'Most of my work is reports to management.' }
];
const QUALIFICATIONS = ['BBA', 'MBA', 'BSc in Engineering', 'Diploma in Engineering', 'MSc'];

/** The open sample cycle: the July–June period containing today, open 10 days ago to 30 days on (room for an escalated MDP), everyone eligible */
export function seedCycle(today: string, categories: Category[], courses: Course[], levelIds: string[]): Cycle {
	const y = Number(today.slice(0, 4));
	const start = Number(today.slice(5, 7)) >= 7 ? y : y - 1;
	const period = `${start}-${start + 1}`;
	const id = `cyc-${period}`;
	return {
		id,
		period,
		opens: addCalendarDays(today, -10),
		closes: addCalendarDays(today, 30),
		// Sep–Jun of the period, so batches before today can be marked; Setup's "after the window" check runs only on save
		training: { from: `${start}-09-01`, to: `${start + 1}-06-30` },
		status: 'published',
		budget: { total: 1500000, byCategory: {} },
		rules: defaultRules(),
		businesses: [],
		levels: [],
		offerings: offeringsOf(id, categories, courses, levelIds),
		publishedAt: `${addCalendarDays(today, -10)}T08:00:00.000Z`
	};
}

/**
 * MDPs for employees with a level and a supervisor in the master (heads with none get none, so they can try the
 * manual supervisor): about two in three submitted, some drafts. Never a course the person completed in five years.
 */
export function seedMdps(
	cycle: Cycle,
	employees: Employee[],
	who: (id: string) => Who,
	done: (id: string) => Map<string, string>,
	names: (w: Who) => { level: string; cluster: string },
	today: string
): Mdp[] {
	const rand = rng(hash(`mdps/${cycle.id}`));
	const out: Mdp[] = [];
	const span = Math.max(1, diffDays(cycle.opens, today) + 1);
	let submitted = 0;
	for (const e of employees) {
		const w = who(e.id);
		if (!w.level || !validSupervisor(e, employees)) continue;
		const r = rand();
		if (r >= 0.88) continue;
		const isSubmitted = r < 0.72;
		const d = done(e.id);
		const mdp: Mdp = {
			id: `mdp-${cycle.id}-${e.id}`,
			cycleId: cycle.id,
			employeeId: e.id,
			status: 'draft',
			lines: [],
			contact: { email: `${e.id.toLowerCase()}@mail.example`, mobile: `01700${e.id.slice(1).padStart(6, '0')}`, qualification: QUALIFICATIONS[Math.floor(rand() * QUALIFICATIONS.length)] },
			updatedAt: `${today}T08:00:00.000Z`,
			log: []
		};
		// A draft has its first categories only
		const cats = isSubmitted ? TNA_CATEGORIES.filter((k) => k !== 'Additional') : TNA_CATEGORIES.slice(0, 1 + Math.floor(rand() * 2));
		for (const k of cats) {
			const rule = cycle.rules[k];
			const want = rule.min + Math.floor(rand() * (rule.max - rule.min + 1));
			for (let n = 0; n < want; n++) {
				const left = choosable(cycle, w, d, mdp, k).filter((o) => !mdp.lines.some((l) => l.offeringId === o.id));
				if (!left.length) break;
				const total = left.reduce((s, o) => s + (POPULAR[o.typeId] ?? 1), 0);
				let roll = rand() * total;
				const o = left.find((x) => (roll -= POPULAR[x.typeId] ?? 1) < 0) ?? left[0];
				mdp.lines.push({ id: `${mdp.id}-l${mdp.lines.length + 1}`, category: k, offeringId: o.id, source: 'Self', status: 'Proposed' });
			}
		}
		if (isSubmitted) {
			if (submitted % 6 === 0) {
				const a = ADDITIONAL[(submitted / 6) % ADDITIONAL.length];
				const line: MdpLine = { id: `${mdp.id}-a1`, category: 'Additional', title: a.title, type: a.type, justification: a.justification, source: 'Self', status: 'Proposed' };
				mdp.lines.push(line);
			}
			const at = addCalendarDays(cycle.opens, Math.min(span - 1, Math.floor(rand() * span)));
			const sup = { id: e.supervisorId!, manual: false };
			Object.assign(mdp, { status: 'pending-supervisor', submittedAt: `${at}T09:00:00.000Z`, submittedBy: e.id, snapshot: snapshotFor(e, w, names(w), mdp.contact, sup) });
			mdp.log.push({ at: `${at}T09:00:00.000Z`, by: e.id, role: 'Employee', action: 'Submitted' });
			submitted++;
		}
		out.push(mdp);
	}
	moveAlong(out, cycle, today);
	return out;
}

/**
 * Sample MDPs at every stage (ld-tna-mdp-approvals): every 4th submitted is with HR (one line rejected), the first two of those
 * approved (one line deferred where there are enough), one returned, and some left waiting past the reminder and escalation days
 */
function moveAlong(mdps: Mdp[], cycle: Cycle, today: string) {
	const titleOf = (l: MdpLine) => (l.category === 'Additional' ? (l.title ?? '') : (cycle.offerings.find((o) => o.id === l.offeringId)?.title ?? ''));
	const submitted = mdps.filter((m) => m.status === 'pending-supervisor');
	const at = (d: string) => `${d}T10:00:00.000Z`;
	const hr = submitted.filter((_, i) => i % 4 === 1);
	hr.forEach((m, i) => {
		const sup = m.snapshot!.supervisorId;
		const sent = (m.submittedAt ?? '').slice(0, 10) < today ? addCalendarDays((m.submittedAt ?? today).slice(0, 10), 1) : today;
		m.lines.forEach((l, j) => {
			if (j === 0) {
				Object.assign(l, { status: 'Rejected', reason: 'Not needed for this role' });
				m.log.push({ at: at(sent), by: sup, role: 'Supervisor', action: `Rejected ${titleOf(l)}`, lineId: l.id, comment: 'Not needed for this role' });
			} else l.status = 'Supervisor Approved';
		});
		Object.assign(m, { status: 'pending-hr', sentAt: at(sent) });
		m.log.push({ at: at(sent), by: sup, role: 'Supervisor', action: 'Sent to HR' });
		if (i < 2) {
			const open = m.lines.filter((l) => l.status === 'Supervisor Approved');
			open.forEach((l, j) => {
				if (j === 0 && open.length >= 3 && l.category !== 'Additional') {
					Object.assign(l, { status: 'Deferred', reason: 'No trainer this cycle' });
					m.log.push({ at: at(today), by: 'L&D Admin', role: 'HR', action: `Deferred ${titleOf(l)}`, lineId: l.id, comment: 'No trainer this cycle' });
				} else {
					Object.assign(l, { status: 'HR Approved', ...(l.category === 'Additional' ? { newCourse: true } : {}) });
					m.log.push({ at: at(today), by: 'L&D Admin', role: 'HR', action: `HR approved ${titleOf(l)}`, lineId: l.id });
				}
			});
			Object.assign(m, { status: 'approved', approvedAt: at(today) });
			m.log.push({ at: at(today), by: 'L&D Admin', role: 'HR', action: 'Approved and locked' });
		}
	});
	const rest = submitted.filter((m) => m.status === 'pending-supervisor');
	const ret = rest[0];
	if (ret) {
		Object.assign(ret, { status: 'returned', returnComment: 'Add one IT course' });
		ret.log.push({ at: at(today), by: ret.snapshot!.supervisorId, role: 'Supervisor', action: 'Returned to the employee', comment: 'Add one IT course' });
	}
	// Waiting past the reminder (3 working days) and escalation (5) days
	rest.slice(1, 4).forEach((m, i) => {
		const d = addWorkingDays(today, [-3, -4, -6][i]);
		m.submittedAt = `${d}T09:00:00.000Z`;
		m.log = [{ at: m.submittedAt, by: m.employeeId, role: 'Employee', action: 'Submitted' }];
	});
}
