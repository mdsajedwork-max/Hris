// Overdue exit tasks by owner for GCPO, the escalation recipient (FR-NTF-02, FR-NTF-03). Pure.
import { workingDaysBetween } from '../offboardingDates';
import { isOpenItem, levelFor } from '../self-exit/notices';
import { planSla } from '../self-exit/sla';
import { currentStageKey } from '../self-exit/stages';
import type { ExitRequest } from '../self-exit/types';
import { isActive } from './selectors';

export interface OverdueItem {
	caseId: string;
	name: string;
	task: string;
	due: string;
	daysLate: number;
	/** Who it has been escalated to at this delay */
	level?: string;
}

export interface OverdueGroup {
	owner: string;
	items: OverdueItem[];
}

export function overdueByOwner(cases: ExitRequest[], today: string): OverdueGroup[] {
	const groups = new Map<string, OverdueItem[]>();
	for (const r of cases.filter(isActive)) {
		if (r.returned) continue;
		const stage = currentStageKey(r);
		for (const item of planSla(r)) {
			// Items with no SLA are never overdue; only the current stage's open items can be late
			if (!item.due || item.stage !== stage || !isOpenItem(r, item) || today <= item.due) continue;
			const daysLate = workingDaysBetween(item.due, today);
			if (daysLate < 1) continue;
			const list = groups.get(item.owner) ?? [];
			list.push({ caseId: r.ownerId, name: r.profile.fullName, task: item.label, due: item.due, daysLate, level: levelFor(daysLate) });
			groups.set(item.owner, list);
		}
	}
	return [...groups.entries()]
		.map(([owner, items]) => ({ owner, items: items.sort((a, b) => b.daysLate - a.daysLate) }))
		.sort((a, b) => b.items.length - a.items.length || b.items[0].daysLate - a.items[0].daysLate);
}
