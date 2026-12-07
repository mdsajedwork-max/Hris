// The seven employee-facing stages. Each maps to FRD steps 1 to 12 (see the FRD process flow, section 4).
import type { ExitRequest, FrdStep, Route, StageKey, StageState } from './types';

export interface StageDef {
	key: StageKey;
	label: string;
	/** Who acts in this stage, as a noun phrase ("Your request is with <owner>") */
	who: string;
	owner: string;
	text: string;
	/** Alternative description for the Sales route */
	textSales?: string;
	steps: FrdStep[];
}

export const STAGES: StageDef[] = [
	{ key: 'application', label: 'Application', who: 'You', owner: 'you', text: 'Your resignation request has been submitted.', steps: [1] },
	{
		key: 'routing',
		label: 'Routing',
		who: 'Department Head',
		owner: 'your department head',
		text: 'Your department head sends the original to HR.',
		textSales: 'Your supervisor sends it to Sales Admin for the Unit Director and Sales Head signatures, then to HR.',
		steps: [2]
	},
	{ key: 'acceptance', label: 'HR acceptance', who: 'HR Department', owner: 'HR', text: 'HR confirms your last working day and notice decision, and issues your clearance form.', steps: [3] },
	{
		key: 'exitTasks',
		label: 'Exit tasks',
		who: 'You, HR and departments',
		owner: 'you, HR and the departments',
		text: 'Exit interview, handover and department clearances run in parallel.',
		steps: [4, 5, 6, 7]
	},
	{ key: 'settlement', label: 'Settlement', who: 'HR Department', owner: 'HR', text: 'HR checks every clearance and prepares your settlement Top Sheet.', steps: [8] },
	{ key: 'approval', label: 'Approval', who: 'Audit and approvers', owner: 'Audit and the approvers', text: 'IAC reviews your file, then Head of HR, Head of F&A / CFO and GCPO approve it.', steps: [9, 10] },
	{ key: 'payment', label: 'Payment', who: 'Accounts & Finance', owner: 'Accounts', text: 'Accounts pays your final settlement and HR closes your file.', steps: [11, 12] }
];

export const stageIndex = (key: StageKey) => STAGES.findIndex((s) => s.key === key);

export const stageText = (def: StageDef, route: Route) => (route === 'Sales' && def.textSales ? def.textSales : def.text);

export const currentStageKey = (r: Pick<ExitRequest, 'stage'>): StageKey => STAGES[r.stage].key;

/** The hero turns green at the Payment stage and once the exit is complete */
export const isSuccess = (r: Pick<ExitRequest, 'withdrawn' | 'closed' | 'stage' | 'returned'>) =>
	!r.withdrawn && (r.closed || (r.stage === STAGES.length - 1 && !r.returned));

export function stageStates(r: Pick<ExitRequest, 'closed' | 'withdrawn' | 'stage' | 'returned'> | null): StageState[] {
	if (!r) return STAGES.map(() => 'waiting');
	return STAGES.map((_, i) => {
		if (r.closed && !r.withdrawn) return 'done';
		if (i < r.stage) return 'done';
		if (i === r.stage) return r.returned ? 'returned' : 'current';
		return 'waiting';
	});
}
