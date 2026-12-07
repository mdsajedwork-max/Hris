// SLA planner (FR-NTF-01, CR-09). Employee tasks count back from the last working day; everything else
// counts forward from it, as the FRD and SOP 6.6 say. Dates skip weekends and holidays.
import { addWorkingDays, dateOnly } from '../offboardingDates';
import { CLEARANCE_CATALOG, SLA_WD } from './config';
import { STAGES, currentStageKey } from './stages';
import type { ExitRequest, StageKey } from './types';

export interface SlaItem {
	id: string;
	label: string;
	owner: string;
	ownedBy: 'employee' | 'other';
	stage: StageKey;
	/** Due date (ISO); undefined where the SOP sets no SLA */
	due?: string;
	/** Employee tasks that open before they are due */
	opensOn?: string;
	clearanceId?: string;
}

export type SlaInput = Pick<ExitRequest, 'submittedAt' | 'route' | 'lastDay' | 'slaRestartedAt' | 'clearances'>;

const latest = (dates: (string | undefined)[]) => dates.filter((d): d is string => !!d).sort().at(-1);

/** Every dated item in the process, in order. Pure: depends only on the request fields it is given. */
export function planSla(r: SlaInput): SlaItem[] {
	const submitted = dateOnly(r.submittedAt)!;
	const routingDue = addWorkingDays(submitted, r.route === 'Sales' ? SLA_WD.routingSales : SLA_WD.routing);
	const acceptanceDue = addWorkingDays(routingDue, SLA_WD.acceptance);

	const clearances: SlaItem[] = r.clearances.map((t) => {
		const slaWd = CLEARANCE_CATALOG.find((d) => d.id === t.id)?.slaWd;
		return {
			id: `clearance.${t.id}`,
			label: `${t.label} clearance`,
			owner: t.owner,
			ownedBy: 'other',
			stage: 'exitTasks',
			clearanceId: t.id,
			due: slaWd ? addWorkingDays(r.lastDay, slaWd) : undefined
		};
	});

	const clearancesDue = latest([r.lastDay, ...clearances.map((c) => c.due)])!;
	const settlementDue = addWorkingDays(clearancesDue, SLA_WD.settlement);
	const iacDue = addWorkingDays(r.slaRestartedAt ?? settlementDue, SLA_WD.iac);
	// Head of HR, CFO and GCPO have no SLA ("per Delegation of Authority"), so payment is planned from IAC
	const paymentDue = addWorkingDays(iacDue, SLA_WD.payment);

	return [
		{ id: 'routing', label: 'Routing to HR', owner: STAGES[1].who, ownedBy: 'other', stage: 'routing', due: routingDue },
		{ id: 'acceptance', label: 'HR acceptance', owner: STAGES[2].who, ownedBy: 'other', stage: 'acceptance', due: acceptanceDue },
		{
			id: 'handover',
			label: 'Handover and clearance form',
			owner: 'You',
			ownedBy: 'employee',
			stage: 'exitTasks',
			opensOn: addWorkingDays(r.lastDay, -SLA_WD.handoverWindow),
			due: r.lastDay
		},
		...clearances,
		{ id: 'settlement', label: 'Settlement Top Sheet', owner: 'HR Department', ownedBy: 'other', stage: 'settlement', due: settlementDue },
		{ id: 'iac', label: 'IAC review', owner: 'Internal Audit and Compliance', ownedBy: 'other', stage: 'approval', due: iacDue },
		{ id: 'payment', label: 'Payment', owner: 'Accounts & Finance', ownedBy: 'other', stage: 'payment', due: paymentDue }
	];
}

export const slaItem = (plan: SlaItem[], id: string) => plan.find((i) => i.id === id);

/** Target date or note for the stage a request is in (the stage's own SLA, or the latest of its items) */
export function stageTarget(r: Pick<ExitRequest, 'stage' | 'approvals'>, plan: SlaItem[], key: StageKey = currentStageKey(r)): { due?: string; note?: string } {
	if (key === 'application') return {};
	if (key === 'approval') {
		const inDoa = r.approvals.some((a) => ['headHrCfo', 'gcpo'].includes(a.id) && a.state === 'current');
		return inDoa ? { note: 'Per Delegation of Authority' } : { due: slaItem(plan, 'iac')?.due };
	}
	if (key === 'exitTasks') return { due: latest(plan.filter((i) => i.stage === 'exitTasks').map((i) => i.due)) };
	return { due: slaItem(plan, key)?.due };
}

/** The FRD's post-LWD critical path: clearances (longest SLA) + HR Top Sheet + IAC + payment, in working days */
export const CRITICAL_PATH_WD =
	Math.max(...CLEARANCE_CATALOG.map((d) => d.slaWd ?? 0)) + SLA_WD.settlement + SLA_WD.iac + SLA_WD.payment;

/** When payment is expected if every step takes its full SLA */
export const expectedPaymentDate = (lastDay: string) => addWorkingDays(lastDay, CRITICAL_PATH_WD);
