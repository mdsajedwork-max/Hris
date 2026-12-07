import { STAGE_ORDER, type EmployeeAppraisal, type StageId } from '$lib/data/appraisalMockData';
import type { BadgeStatus } from '$lib/components/ui/Badge.svelte';

export type TeamAction = 'rate' | 'view' | 'resolve' | null;

export interface TeamStatus {
	label: string;
	tone: BadgeStatus;
	action: TeamAction;
}

const at = (stage: StageId, target: StageId) => STAGE_ORDER.indexOf(stage) >= STAGE_ORDER.indexOf(target);

/** One status per direct report, shared by the team list and the detail view */
export function teamStatus(a: EmployeeAppraisal, stage: StageId): TeamStatus {
	if (a.dispute?.status === 'open') {
		return { label: 'Concern raised', tone: 'Absent', action: stage === 'dispute-window' ? 'resolve' : 'view' };
	}
	if (at(stage, 'result-published')) {
		if (!a.supervisor.submitted) return { label: 'Not rated', tone: 'Absent', action: 'view' };
		if (a.dispute?.status === 'resolved') return { label: 'Concern resolved', tone: 'Present', action: 'view' };
		return { label: 'Result published', tone: 'Leave', action: 'view' };
	}
	if (a.supervisor.submitted) return { label: 'Rated', tone: 'Present', action: 'view' };
	if (stage === 'supervisor-rating') {
		return a.self.submitted
			? { label: 'Ready to rate', tone: 'Late', action: 'rate' }
			: { label: 'No self-rating', tone: 'Late', action: 'rate' };
	}
	if (at(stage, 'calculation')) return { label: 'Not rated', tone: 'Absent', action: 'view' };
	if (stage === 'self-rating') {
		return a.self.submitted
			? { label: 'Self-rated', tone: 'Movement', action: 'view' }
			: { label: 'Self-rating due', tone: 'neutral', action: 'view' };
	}
	if (a.topicReview.status !== 'confirmed') return { label: 'Topics pending', tone: 'neutral', action: 'view' };
	return { label: 'Topics set', tone: 'neutral', action: 'view' };
}
