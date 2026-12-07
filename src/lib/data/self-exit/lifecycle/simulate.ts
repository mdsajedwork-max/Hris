// Dev-only progression: stands in for reviewers until a backend exists. Each call performs the next
// default step for the current stage, using the same actions real reviewers will use.
import { isOpen } from '../clearance';
import { STAGES, currentStageKey, stageIndex } from '../stages';
import type { ExitRequest, StageKey } from '../types';
import { acceptRequest, acknowledgeSuccessor, setClearanceResult, setExitInterview, submitHandover, tickAllItems } from './exitTasks';
import { approveNext, closeCase, publishTopSheet, recordPayment } from './settlement';
import { moveToStage, type Ctx } from './core';
import { acknowledgeHandover, forwardToHr, recordSalesSignature, salesAdminForward } from './routing';

/** Next default step: route, accept, clear one thing, publish, approve, pay, close */
export function advance(r: ExitRequest, ctx: Ctx) {
	if (r.closed || r.returned) return;
	switch (currentStageKey(r)) {
		case 'routing':
			if (r.routing) {
				// Sales Admin collects both signatures, then sends the original to HR
				recordSalesSignature(r, 'unitDirector', 'Unit Director', ctx);
				recordSalesSignature(r, 'salesHead', 'Sales Head', ctx);
				salesAdminForward(r, ctx);
			}
			else forwardToHr(r, r.profile.manager, undefined, ctx);
			break;
		case 'acceptance':
			acceptRequest(r, ctx);
			break;
		case 'exitTasks':
			advanceExitTasks(r, ctx);
			break;
		case 'settlement':
			publishTopSheet(r, 'Initial calculation', ctx);
			break;
		case 'approval':
			approveNext(r, ctx);
			break;
		case 'payment':
			if (r.approvals.find((a) => a.id === 'payment')?.state === 'done') closeCase(r, ctx);
			else recordPayment(r, ctx);
			break;
	}
}

function advanceExitTasks(r: ExitRequest, ctx: Ctx) {
	if (r.exitInterview.status !== 'done') return setExitInterview(r, { status: 'done' }, ctx);
	// The employee's handover, then the successor's and the supervisor's acknowledgements
	if (!r.handover.submittedAt) {
		r.handover.draft = { tasks: [{ text: 'Open tasks', extra: 'Handed over' }], successor: 'A. Karim', handoverDetails: 'Files are on the shared drive.' };
		r.handover.signedName = r.profile.fullName;
		r.handover.consent = true;
		return submitHandover(r, ctx);
	}
	if (!r.handover.successorAck) return acknowledgeSuccessor(r, ctx);
	if (!r.handover.supervisorAck && r.exitType !== 'Death') return acknowledgeHandover(r, r.profile.manager, ctx);
	const next = r.clearances.find(isOpen);
	if (!next) return;
	const dues = next.duesHead ? r.profile.mockDues[next.id] : undefined;
	tickAllItems(r, next.id);
	if (dues) setClearanceResult(r, next.id, { status: 'dues', amount: dues, comment: 'Outstanding balance to be deducted from your settlement' }, ctx);
	else setClearanceResult(r, next.id, { status: 'cleared' }, ctx);
}

/** Undo what exists only from `key` on, then return to the stage before it */
const UNDO: Partial<Record<StageKey, { to: StageKey; undo?: (r: ExitRequest) => void }>> = {
	acceptance: { to: 'routing', undo: (r) => (r.routing = undefined) },
	exitTasks: {
		to: 'acceptance',
		undo: (r) => {
			r.accepted = undefined;
			r.clearances = [];
			r.exitInterview = { ...r.exitInterview, status: 'pending', date: undefined, mode: undefined, notes: undefined };
			r.handover.submittedAt = undefined;
			r.handover.successorAck = undefined;
			r.gateException = undefined;
		}
	},
	settlement: { to: 'exitTasks' },
	approval: {
		to: 'settlement',
		undo: (r) => {
			r.topSheets = [];
			r.approvals = [];
			r.slaRestartedAt = undefined;
		}
	},
	payment: {
		to: 'approval',
		undo: (r) => {
			r.payment = undefined;
			const [pay, prev] = [r.approvals.at(-1), r.approvals.at(-2)];
			if (pay) pay.state = 'waiting';
			if (prev) prev.state = 'current';
		}
	}
};

/** Step back one stage, or undo a close or return */
export function stepBack(r: ExitRequest, ctx: Ctx) {
	if (r.withdrawn) return;
	if (r.closed) {
		r.closed = false;
		r.closedAt = undefined;
		ctx.emit('step', 'Case reopened', 'HR Department');
		return;
	}
	if (r.returned) {
		r.returned = false;
		r.fixes.forEach((f) => (f.resolved = true));
		ctx.emit('step', 'The reviewer took the request back', 'System');
		return;
	}
	const step = UNDO[currentStageKey(r)];
	if (!step) return;
	step.undo?.(r);
	moveToStage(r, step.to, ctx);
	ctx.emit('step', `Moved back to ${STAGES[stageIndex(step.to)].label}`, 'System');
}
