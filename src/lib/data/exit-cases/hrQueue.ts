// HR's action queue by FRD step: accept (3), interview (4), ready to check (6/7), Top Sheet (8),
// returned (9/10), close (12), and exceptions. Feeds the sidebar badge and the Exit Desk panel.
import { isOpen } from '../self-exit/clearance';
import { stepFor } from '../self-exit/lifecycle/lanes';
import { planSla } from '../self-exit/sla';
import type { ExitRequest } from '../self-exit/types';
import { isActive, type ActionItem } from './selectors';

export function hrActions(cases: ExitRequest[]): ActionItem[] {
	const out: ActionItem[] = [];
	for (const r of cases.filter(isActive)) {
		const name = r.profile.fullName;
		const plan = planSla(r);
		const add = (kind: ActionItem['kind'], title: string, text: string, due?: string) => out.push({ id: `${r.ownerId}:${kind}`, caseId: r.ownerId, kind, title, text, due });

		if (r.stage === 2 && !r.accepted) add('accept', `Accept ${name}'s resignation`, 'Set the last working day and notice decision.', plan.find((i) => i.id === 'acceptance')?.due);
		if (r.accepted && r.exitInterview.status !== 'done' && r.exitType !== 'Death') {
			add('interview', `Run ${name}'s exit interview`, r.exitInterview.answeredAt ? 'Answers are in. Read them and record it.' : r.exitInterview.date ? `Scheduled ${r.exitInterview.date}.` : 'Schedule and record it.');
		}
		if (r.stage === 3 && r.clearances.length > 0 && r.clearances.every((c) => !isOpen(c)) && !r.handover.submittedAt) {
			add('check', `Check ${name}'s clearances`, 'Departments are done. The handover is still missing.');
		}
		if (r.stage === 4) add('topsheet', `Prepare ${name}'s Top Sheet`, 'Cross-check documents, then publish.', plan.find((i) => i.id === 'settlement')?.due);
		const held = r.approvals.find((a) => a.state === 'held');
		if (held) add('returned', `${name}'s file was returned`, held.holdReason ?? 'Fix it and resubmit.');
		if (r.stage === 6 && r.approvals.find((a) => a.id === 'payment')?.state === 'done') add('close', `Close ${name}'s case`, 'Payment is done. Complete the closing checklist.');
		if (stepFor(r, 'hr')) add('sign', `Sign ${name} as Head of HR`, 'The CFO and Head of HR both acknowledge this step.');
		if (r.withdrawal?.state === 'pending') add('withdrawal', `${name} asked to withdraw`, r.withdrawal.reason);
		if (r.correction) add('correction', `${name} reported a wrong detail`, r.correction.note);
	}
	// Certificate requests arrive after the case is closed
	for (const r of cases.filter((c) => c.closed && !c.withdrawn && c.certificateRequested && !c.certificateIssued)) {
		out.push({ id: `${r.ownerId}:certificate`, caseId: r.ownerId, kind: 'close', title: `Issue ${r.profile.fullName}'s experience certificate`, text: 'Requested after closure.' });
	}
	return out;
}

export const HR_KIND_LABEL: Record<ActionItem['kind'], string> = {
	forward: 'To forward',
	handover: 'Handover',
	clearance: 'Clearances',
	accept: 'To accept',
	interview: 'Interviews to run',
	check: 'Ready to check',
	topsheet: 'Top Sheets to prepare',
	returned: 'Returned files',
	withdrawal: 'Withdrawal requests',
	correction: 'Corrections',
	close: 'To close',
	payment: 'To pay',
	sign: 'To sign',
	approve: 'To approve'
};

/** Which board tab each kind of item belongs to, for links from the queue */
export const KIND_TAB: Partial<Record<ActionItem['kind'], string>> = {
	accept: 'accept',
	interview: 'exit',
	check: 'exit',
	topsheet: 'topsheet',
	returned: 'returned',
	close: 'close'
};
