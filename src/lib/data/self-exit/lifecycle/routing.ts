// Supervisor / Dept Head actions (FRD steps 2, 5, 6a) and the HR-initiated death case.
import { formatDate } from '../../offboardingDates';
import { acceptRequest } from './exitTasks';
import { createRequest, moveToStage, type Ctx, type NewRequest } from './core';
import type { ExitRequest } from '../types';

/** Step 2: the supervisor forwards the resignation. Sales goes to Sales Admin first (6.1.3), others straight to HR. */
export function forwardToHr(r: ExitRequest, by: string, note: string | undefined, ctx: Ctx) {
	if (r.routing) return;
	r.routing = { at: ctx.now, by, note: note?.trim() || undefined };
	if (r.route === 'Sales') {
		ctx.emit('step', 'Your supervisor sent your request to Sales Admin for the Unit Director and Sales Head signatures', by);
		return;
	}
	ctx.emit('step', 'Your department head sent your request to HR', by);
	moveToStage(r, 'acceptance', ctx);
}

export type SalesSigner = 'unitDirector' | 'salesHead';
export const SIGNER_LABEL: Record<SalesSigner, string> = { unitDirector: 'Unit Director', salesHead: 'Sales Head' };

/** Sales Admin records one of the two signatures the original needs (SOP 6.6.1) */
export function recordSalesSignature(r: ExitRequest, which: SalesSigner, name: string, ctx: Ctx) {
	if (r.route !== 'Sales' || !r.routing || !name.trim()) return;
	r.routing.signatures = { ...r.routing.signatures, [which]: { by: name.trim(), at: ctx.now } };
	ctx.emit('step', `${SIGNER_LABEL[which]} ${name.trim()} signed your resignation`, 'Sales Admin');
}

/** The signature that is still missing, or null when both are recorded */
export const missingSignature = (r: Pick<ExitRequest, 'routing'>): string | null => {
	const s = r.routing?.signatures;
	return !s?.unitDirector ? SIGNER_LABEL.unitDirector : !s?.salesHead ? SIGNER_LABEL.salesHead : null;
};

/** Sales Admin sends the original to HR once both signatures are in. Returns an error, or null on success. */
export function salesAdminForward(r: ExitRequest, ctx: Ctx): string | null {
	if (r.route !== 'Sales' || !r.routing) return 'This is not a Sales case waiting for Sales Admin.';
	const missing = missingSignature(r);
	if (missing) return `The ${missing} signature is still missing.`;
	ctx.emit('step', 'Sales Admin sent your request to HR with both signatures', 'Sales Admin');
	moveToStage(r, 'acceptance', ctx);
	return null;
}

/** Step 5: the supervisor signs that they have received the handover */
export function acknowledgeHandover(r: ExitRequest, name: string, ctx: Ctx) {
	if (!r.handover.submittedAt || r.handover.supervisorAck) return;
	r.handover.supervisorAck = { name, at: ctx.now };
	ctx.emit('step', `${name} acknowledged your handover`, name);
}

export interface DeathReport {
	profile: NewRequest['profile'];
	route: NewRequest['route'];
	date: string;
	reporter: string;
	nominee: string;
}

/** HR-initiated: employee steps 1 to 3 are skipped, the signature and exit interview are waived (FRD 6.2) */
export function startDeathCase(input: DeathReport, ctx: Ctx): ExitRequest {
	const r = createRequest(
		{ profile: input.profile, route: input.route, lastDay: input.date, reason: 'Death', letter: { name: 'Death notification', size: 0, type: 'text/plain' }, form: {}, ownerId: `case-${Math.random().toString(36).slice(2, 8)}`, exitType: 'Death' },
		ctx
	);
	r.death = { date: input.date, reporter: input.reporter, nominee: input.nominee };
	r.routing = { at: ctx.now, by: input.reporter };
	ctx.emit('step', `${input.reporter} reported the death on ${formatDate(input.date)}. HR opened the case`, input.reporter);
	acceptRequest(r, ctx);
	r.exitInterview = { status: 'done' };
	r.handover.submittedAt = ctx.now;
	return r;
}
