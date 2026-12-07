// Reminders and escalation notices shown to the employee (FR-NTF-02). Derived from the SLA plan and
// the request state on every read, so they can never go stale.
import { addWorkingDays, formatDate, workingDaysBetween } from '../offboardingDates';
import { ESCALATION } from './config';
import { isOpen } from './clearance';
import { plural } from './format';
import { planSla, type SlaItem } from './sla';
import { currentStageKey } from './stages';
import type { ExitRequest } from './types';

export interface Notice {
	key: string;
	kind: 'reminder' | 'breach';
	title: string;
	detail: string;
	/** Who the delay has been escalated to (breach only) */
	escalatedTo?: string;
}

export const levelFor = (daysLate: number) => [...ESCALATION].reverse().find((e) => daysLate >= e.afterWd)?.to;

export function isOpenItem(r: ExitRequest, item: SlaItem): boolean {
	if (item.id === 'handover') return !r.handover.submittedAt;
	if (item.clearanceId) {
		const t = r.clearances.find((c) => c.id === item.clearanceId);
		// A rejected clearance waits on the employee, so it is not a department delay
		return !!t && isOpen(t) && t.status !== 'rejected';
	}
	return true;
}

export function buildNotices(r: ExitRequest, today: string): Notice[] {
	if (r.closed || r.withdrawn || r.returned) return [];
	const stage = currentStageKey(r);
	const out: Notice[] = [];

	for (const item of planSla(r)) {
		if (!item.due || item.stage !== stage || !isOpenItem(r, item)) continue;

		if (item.ownedBy === 'employee' && addWorkingDays(today, 1) === item.due) {
			out.push({
				key: `${item.id}:reminder`,
				kind: 'reminder',
				title: `${item.label} is due tomorrow`,
				detail: `Complete it by ${formatDate(item.due)} so your clearance and payment are not delayed.`
			});
		}

		const late = today > item.due ? workingDaysBetween(item.due, today) : 0;
		if (late > 0) {
			const to = levelFor(late);
			out.push({
				key: `${item.id}:breach:${to}`,
				kind: 'breach',
				title: `${item.label} is ${plural(late, 'working day')} late`,
				detail:
					item.ownedBy === 'employee'
						? `Submit it now. Until you do, your clearances and final payment cannot move forward.`
						: `${item.owner} has been asked to act by ${formatDate(addWorkingDays(today, 1))}. This delays your final payment.`,
				escalatedTo: item.ownedBy === 'employee' ? undefined : to
			});
		}
	}
	return out;
}
