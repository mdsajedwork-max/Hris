// In-app notices of the TNA (ld-tna-admin-notices; doc §8, email and SMS out of scope): the cycle-open banner with its countdown,
// what happened to an employee's MDP since they last opened it, and their trainings deferred in the last closed cycle.
import { diffDays, formatDate } from '../../offboardingDates';
import type { Who } from '../training/seenBy';
import { lineKey } from './admin';
import { courseKeyOf } from './batches';
import { isOpen } from './cycle';
import { eligible } from './offerings';
import type { Cycle, Mdp, MdpLine, Offering } from './types';

/** "<period> TNA is open until <date>" while the person can still submit; urgent within 7 days of the close date */
export function cycleBanner(cycle: Cycle | undefined, mdp: Pick<Mdp, 'status'> | undefined, eligible: boolean, today: string): { text: string; urgent: boolean; daysLeft: number } | null {
	if (!cycle || !eligible || !isOpen(cycle, today) || (mdp && mdp.status !== 'draft' && mdp.status !== 'returned')) return null;
	const daysLeft = diffDays(today, cycle.closes);
	const urgent = daysLeft <= 7;
	const text = !urgent ? `${cycle.period} TNA is open until ${formatDate(cycle.closes)}` : daysLeft <= 0 ? 'Last day to submit your MDP' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left to submit your MDP`;
	return { text, urgent, daysLeft };
}

export interface DecisionNotice {
	kind: 'returned' | 'approved' | 'rejected' | 'hr';
	text: string;
}

const DECIDERS = new Set(['Supervisor', 'HOD']);

/** What happened to the MDP since the employee last opened it: returned, trainings approved or rejected by the supervisor, approved by HR */
export function decisionNotices(m: Mdp): DecisionNotice[] {
	const fresh = m.log.filter((e) => !m.seenAt || e.at > m.seenAt);
	if (!fresh.length) return [];
	const out: DecisionNotice[] = [];
	const ret = fresh.filter((e) => e.action === 'Returned to the employee' || e.action === 'Unlocked').at(-1);
	if (ret && m.status === 'returned') out.push({ kind: 'returned', text: `Your MDP was returned${ret.comment ? `: ${ret.comment}` : ''}` });
	const bySup = fresh.filter((e) => DECIDERS.has(e.role));
	// A bulk approval logs once for every training it approved
	const approved = bySup.some((e) => e.action === 'Approved every training')
		? m.lines.filter((l) => l.source !== 'Supervisor' && l.status !== 'Rejected' && l.status !== 'Proposed').length
		: bySup.filter((e) => e.action.startsWith('Approved ')).length;
	const rejected = bySup.filter((e) => e.action.startsWith('Rejected ')).length;
	if (approved) out.push({ kind: 'approved', text: `${approved} training${approved === 1 ? '' : 's'} approved by your supervisor` });
	if (rejected) out.push({ kind: 'rejected', text: `${rejected} rejected by your supervisor` });
	if (fresh.some((e) => e.action === 'Approved and locked')) out.push({ kind: 'hr', text: 'Your MDP was approved by HR' });
	return out;
}

export interface DeferredSuggestion {
	line: MdpLine;
	title: string;
	reason: string;
	/** This cycle's offering of the same course open to the person and not chosen yet; none means it can't be added */
	offering?: Offering;
}

/** The person's trainings deferred in the latest closed cycle before this one, and whether each can be added now */
export function deferredFromLast(cycles: Cycle[], mdps: Mdp[], employeeId: string, current: Cycle, who: Who, chosen: MdpLine[]): DeferredSuggestion[] {
	const prev = cycles.filter((c) => c.status === 'closed' && c.id !== current.id && c.period < current.period).sort((a, b) => b.period.localeCompare(a.period))[0];
	const old = prev && mdps.find((m) => m.cycleId === prev.id && m.employeeId === employeeId);
	if (!prev || !old) return [];
	const have = new Set(chosen.filter((l) => l.status !== 'Rejected' && l.offeringId).map((l) => current.offerings.find((o) => o.id === l.offeringId)?.courseId));
	return old.lines
		.filter((l) => l.status === 'Deferred')
		.map((l) => {
			const key = courseKeyOf(prev, l);
			const offering = l.category === 'Additional' ? undefined : current.offerings.find((o) => o.courseId === key && eligible(o, who) && !have.has(o.courseId));
			return { line: l, title: lineKey(prev, l).title, reason: l.reason ?? '', offering };
		});
}
