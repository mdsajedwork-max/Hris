// Actions between the employee and reviewers: fixes, comments, correction flag, withdrawal (FR-RES-06).
import { STAGES } from '../stages';
import type { ExitRequest } from '../types';
import { uid, type Ctx } from './core';

export const openFixes = (r: ExitRequest) => r.fixes.filter((f) => !f.resolved);

/** A reviewer sends the request back with a note and the form steps to edit */
export function returnForFix(r: ExitRequest, note: string, steps: number[], ctx: Ctx) {
	if (r.closed || r.returned) return;
	const by = STAGES[r.stage].who;
	r.returned = true;
	r.fixes.push({ id: uid(), stage: r.stage, by, note, steps, at: ctx.now, resolved: false });
	ctx.emit('fix', `${by} sent your request back: ${note}`, by);
}

export function resolveFix(r: ExitRequest, form: Record<string, unknown>, ctx: Ctx) {
	r.fixes.forEach((f) => (f.resolved = true));
	r.returned = false;
	r.stageEnteredAt = ctx.now;
	r.form = form;
	ctx.emit('step', 'You updated your request', 'You', false);
}

export function addComment(r: ExitRequest, text: string, stage: number, ctx: Ctx) {
	if (!text.trim()) return;
	r.comments.push({ id: uid(), stage, by: 'You', text: text.trim(), at: ctx.now, mine: true, read: true });
	ctx.emit('reply', `You replied: ${text.trim()}`, 'You', false);
}

export function addReviewerComment(r: ExitRequest, text: string, ctx: Ctx) {
	if (r.closed) return;
	const by = STAGES[r.stage].who;
	r.comments.push({ id: uid(), stage: r.stage, by, text, at: ctx.now, mine: false, read: false });
	ctx.emit('comment', `${by} commented: ${text}`, by);
}

/** A named reviewer (for example GCPO) comments on a case for the owning department to see */
export function addRoleComment(r: ExitRequest, by: string, text: string, ctx: Ctx) {
	if (r.closed || !text.trim()) return;
	r.comments.push({ id: uid(), stage: r.stage, by, text: text.trim(), at: ctx.now, mine: false, read: false });
	ctx.emit('comment', `${by} commented: ${text.trim()}`, by);
}

export function markRead(r: ExitRequest) {
	r.comments.forEach((c) => (c.read = true));
	r.events.forEach((e) => (e.unread = false));
}

/** Employee flags a wrong master-data field for HR. It does not change the data (FR-RES-02). */
export function flagCorrection(r: ExitRequest, note: string, ctx: Ctx) {
	if (!note.trim()) return;
	r.correction = { note: note.trim(), at: ctx.now };
	ctx.emit('step', `You asked HR to correct your details: ${note.trim()}`, 'You', false);
}

/** Before HR accepts, the employee withdraws directly */
export function withdraw(r: ExitRequest, ctx: Ctx) {
	if (r.closed || r.accepted) return;
	r.withdrawn = true;
	r.closed = true;
	ctx.emit('step', 'You withdrew your request', 'You', false);
}

/** After acceptance only HR can allow withdrawal, so the employee asks (FR-RES-06) */
export function requestWithdrawal(r: ExitRequest, reason: string, ctx: Ctx) {
	if (r.closed || !r.accepted || !reason.trim()) return;
	r.withdrawal = { state: 'pending', reason: reason.trim(), at: ctx.now };
	ctx.emit('step', `You asked HR to withdraw your resignation: ${reason.trim()}`, 'You', false);
}

/** HR decides on a withdrawal request (Head of HR approval) */
export function decideWithdrawal(r: ExitRequest, approve: boolean, ctx: Ctx) {
	if (r.withdrawal?.state !== 'pending') return;
	if (approve) {
		r.withdrawn = true;
		r.closed = true;
		r.withdrawal = undefined;
		ctx.emit('step', 'HR approved your withdrawal. Your case is closed', 'Head of HR');
	} else {
		r.withdrawal.state = 'rejected';
		ctx.emit('step', 'HR did not approve your withdrawal. Your exit continues', 'Head of HR');
	}
}
