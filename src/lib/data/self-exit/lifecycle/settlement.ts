// Actions for Settlement, Approval and Payment (FR-SET, FR-APR, FR-ARC). Reviewer-side in real life;
// here they are driven by the dev simulator.
import { estimateForRequest } from '../estimate';
import { applyDraft, type TopSheetDraft } from '../topsheet';
import { money } from '../format';
import { formatDate } from '../../offboardingDates';
import { currentStageKey } from '../stages';
import type { ApprovalStep, ExitRequest } from '../types';
import { moveToStage, type Ctx } from './core';
import { buildChain, currentApproval, restartChain, signAsLane } from './lanes';

/** HR publishes a Top Sheet version. The calculation is frozen at this moment (FR-SET-07). */
export function publishTopSheet(r: ExitRequest, reason: string, ctx: Ctx, draft?: TopSheetDraft) {
	const version = r.topSheets.length + 1;
	r.topSheets.push({
		version,
		calculatedOn: ctx.today,
		reference: `${r.reference}/TS-${version}`,
		reason,
		estimate: draft ? applyDraft(estimateForRequest(r), draft) : estimateForRequest(r)
	});
	ctx.emit('settlement', version === 1 ? 'HR published your settlement Top Sheet' : `HR recalculated your Top Sheet (version ${version}): ${reason}`, 'HR Department');
	if (r.approvals.some((a) => a.rejected)) restartChain(r);
	if (version === 1) {
		r.approvals = buildChain(r.topSheets.at(-1)?.estimate.net ?? 0, ctx.now);
		moveToStage(r, 'approval', ctx);
	}
}

/** Simulator: the current step is signed by every role of its lane, then the file moves on */
export const approveNext = signAsLane;

/** An approver returns the file to HR with a reason (FR-APR-02) */
export function holdApproval(r: ExitRequest, reason: string, ctx: Ctx) {
	const cur = currentApproval(r);
	if (!cur || cur.id === 'payment') return;
	cur.state = 'held';
	cur.holdReason = reason;
	ctx.emit('settlement', `${cur.owner} returned your file to HR: ${reason}`, cur.owner);
}

/** HR resubmits after a return; the SLA restarts */
export function resumeApproval(r: ExitRequest, ctx: Ctx) {
	const held = r.approvals.find((a) => a.state === 'held');
	// A rejected file needs a new Top Sheet version, not a plain resubmit
	if (!held || held.rejected) return;
	held.state = 'current';
	held.holdReason = undefined;
	r.slaRestartedAt = ctx.today;
	ctx.emit('settlement', 'HR resubmitted your file after the return', 'HR Department');
}

/** Accounts records the payment from the details it enters (FR-APR-05). Needs the payment step to be current. */
export function recordPaymentWith(r: ExitRequest, input: { reference: string; paidOn: string; amount: number }, ctx: Ctx) {
	const pay = r.approvals.find((a) => a.id === 'payment');
	if (!pay || pay.state !== 'current' || r.payment) return;
	pay.state = 'done';
	pay.doneAt = ctx.now;
	r.payment = { type: r.paymentType, reference: input.reference.trim(), paidOn: input.paidOn, amount: input.amount };
	ctx.emit('settlement', `Your final settlement of ${money(input.amount)} was paid on ${formatDate(input.paidOn)}`, 'Accounts & Finance');
}

/** A negative net is not paid: Accounts raises a recovery and HR closes the case */
export function raiseRecovery(r: ExitRequest, ctx: Ctx) {
	const net = r.topSheets.at(-1)?.estimate.net ?? estimateForRequest(r).net;
	const pay = r.approvals.find((a) => a.id === 'payment');
	if (!pay || pay.state !== 'current') return;
	pay.state = 'done';
	pay.doneAt = ctx.now;
	ctx.emit('settlement', `Finance raised a recovery of ${money(-net)}`, 'Accounts & Finance');
}

/** Simulator: pays with a generated reference, or raises the recovery when the net is negative */
export function recordPayment(r: ExitRequest, ctx: Ctx) {
	const net = r.topSheets.at(-1)?.estimate.net ?? estimateForRequest(r).net;
	if (net < 0) return raiseRecovery(r, ctx);
	const reference = r.paymentType === 'Online' ? `TXN-${Math.floor(Math.random() * 900000) + 100000}` : `CHQ-${Math.floor(Math.random() * 90000) + 10000}`;
	recordPaymentWith(r, { reference, paidOn: ctx.today, amount: net }, ctx);
}

/** HR closes the case after payment (or after a recovery is noted) and archives the file */
export function closeCase(r: ExitRequest, ctx: Ctx) {
	if (currentStageKey(r) !== 'payment') return;
	r.closed = true;
	r.closedAt = ctx.now;
	ctx.emit('step', 'HR closed your case and archived your file', 'HR Department');
}

export function requestCertificate(r: ExitRequest, ctx: Ctx) {
	if (!r.closed || r.certificateRequested) return;
	r.certificateRequested = true;
	ctx.emit('step', 'You requested an experience certificate', 'You', false);
}
