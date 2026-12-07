// Shared plumbing for lifecycle actions: context, stage moves and request creation.
// Actions are plain functions over an ExitRequest so a backend can replace them one by one.
import type { ListRow } from '$lib/components/ui/ListInput.svelte';
import { DATA_VERSION, ME } from '../config';
import { emptyHandover } from '../handover';
import { interviewFor } from '../interview';
import { stageIndex } from '../stages';
import type { EmployeeProfile, ExitRequest, ExitType, FileMeta, RequestEvent, Route, StageKey } from '../types';

export type Emit = (kind: RequestEvent['kind'], text: string, by: string, unread?: boolean) => void;

/** What every action needs: where to log, and the clock (injectable so the simulator can time-travel) */
export interface Ctx {
	emit: Emit;
	/** ISO datetime */
	now: string;
	/** ISO date */
	today: string;
}

export const uid = () => Math.random().toString(36).slice(2, 9);

export function moveToStage(r: ExitRequest, key: StageKey, ctx: Ctx) {
	r.stage = stageIndex(key);
	r.stageEnteredAt = ctx.now;
}

export interface NewRequest {
	profile: EmployeeProfile;
	route: Route;
	lastDay: string;
	reason: string;
	letter: FileMeta;
	form: Record<string, unknown>;
	claims?: ListRow[];
	ownerId?: string;
	exitType?: ExitType;
	createdBy?: 'HR';
}

export function createRequest(input: NewRequest, ctx: Ctx): ExitRequest {
	const r: ExitRequest = {
		ownerId: input.ownerId ?? ME,
		exitType: input.exitType ?? 'Resignation',
		createdBy: input.createdBy,
		dataVersion: DATA_VERSION,
		reference: `EXT-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000) + 1000}`,
		profile: input.profile,
		route: input.route,
		submittedAt: ctx.now,
		lastDay: input.lastDay,
		reason: input.reason,
		letter: input.letter,
		stage: stageIndex('routing'),
		stageEnteredAt: ctx.now,
		returned: false,
		closed: false,
		withdrawn: false,
		exitInterview: { status: 'pending', template: input.route, questions: interviewFor(input.route) },
		handover: emptyHandover(),
		clearances: [],
		topSheets: [],
		approvals: [],
		paymentType: 'Online',
		certificateRequested: false,
		claims: input.claims ?? [],
		fixes: [],
		comments: [],
		events: [],
		form: input.form
	};
	const sales = input.route === 'Sales';
	if (input.createdBy === 'HR') {
		ctx.emit('step', `HR submitted the resignation on behalf of ${input.profile.fullName}`, 'HR Department');
		ctx.emit('step', 'Sent straight to HR for acceptance', 'System', false);
	} else {
		ctx.emit('step', 'You submitted your resignation request', 'You', false);
		ctx.emit('step', sales ? 'Sent to your supervisor, then Sales Admin' : 'Sent to your department head', 'System', false);
	}
	return r;
}
