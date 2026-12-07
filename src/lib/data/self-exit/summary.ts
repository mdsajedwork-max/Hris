// Plain-words summary of where a request stands, for the tracker hero. Pure.
import { diffDays, formatDate } from '../offboardingDates';
import { releasedCount } from './clearance';
import { handoverWindow } from './handover';
import { STAGES } from './stages';
import type { ExitRequest } from './types';

export interface RequestSummary {
	headline: string;
	sub: string;
	/** What the employee should know they need to do, or that nothing is needed */
	hint: string;
}

export function summarize(r: ExitRequest, today: string): RequestSummary {
	const stage = STAGES[r.stage];
	const left = diffDays(today, r.lastDay);
	const base = `Reference ${r.reference}`;
	const sub = r.withdrawn ? base : `${base} · Last working day ${formatDate(r.lastDay)}${left >= 0 && !r.closed ? ` · ${left} days to go` : ''}`;

	if (r.rejection) return { headline: 'HR did not accept your resignation', sub, hint: r.rejection.reason };
	if (r.withdrawn) return { headline: 'Your request was withdrawn', sub, hint: '' };
	if (r.closed) return { headline: 'Your exit is complete', sub, hint: '' };
	if (r.withdrawal?.state === 'pending') return { headline: 'HR is reviewing your withdrawal request', sub, hint: 'Your exit continues until HR decides.' };
	if (r.returned) return { headline: `${stage.who} sent your request back`, sub, hint: '' };

	let hint = 'Nothing needed from you right now.';
	if (stage.key === 'exitTasks') {
		const { done, total } = releasedCount(r);
		const w = handoverWindow(r.lastDay, today, r.handover.submittedAt);
		hint =
			w.state === 'open' || w.state === 'overdue'
				? `Your handover and clearance form are due by ${formatDate(w.dueOn)}.`
				: w.state === 'before'
					? `Your handover opens on ${formatDate(w.opensOn)}. ${done} of ${total} clearances done.`
					: `${done} of ${total} clearances done.`;
	}
	const headline = stage.key === 'exitTasks' ? 'Your exit tasks are open' : `Your request is with ${stage.owner}`;
	return { headline, sub, hint };
}
