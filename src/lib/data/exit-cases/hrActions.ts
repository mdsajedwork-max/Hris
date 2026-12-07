// What HR can do to a case, as validated wrappers over lifecycle actions (see lifecycle/hr.ts).
import { estimateForRequest } from '../self-exit/estimate';
import { decideWithdrawal } from '../self-exit/lifecycle/conversation';
import { grantGateException } from '../self-exit/lifecycle/exitTasks';
import * as hr from '../self-exit/lifecycle/hr';
import { publishTopSheet, resumeApproval } from '../self-exit/lifecycle/settlement';
import { applyDraft, type TopSheetDraft } from '../self-exit/topsheet';
import type { ExitInterview, FileMeta, NoticeDecision, PaymentType } from '../self-exit/types';
import { closingDone, topSheetBlockers } from './hrValidation';
import { registry } from './registry.svelte';
import { HR_NAME } from './roles';

export const accept = (id: string, lastDay: string, decision: NoticeDecision) => registry.act(id, (r, c) => hr.acceptWithDecision(r, { lastDay, decision }, c));
export const hold = (id: string, reason: string) => registry.act(id, (r, c) => hr.holdRequest(r, reason, c));
export const reject = (id: string, reason: string) => registry.act(id, (r, c) => hr.rejectRequest(r, reason, c));

export const schedule = (id: string, v: Required<Pick<ExitInterview, 'date' | 'mode' | 'interviewer' | 'template'>>) => registry.act(id, (r, c) => hr.scheduleInterview(r, v, c));
export const completeInterview = (id: string, notes: string) => registry.act(id, (r, c) => hr.completeInterview(r, notes, c));

export const crossCheck = (id: string, item: string, value: boolean) => registry.act(id, (r) => hr.setCrossCheck(r, item, value));
export const exception = (id: string, reason: string) => registry.act(id, (r, c) => grantGateException(r, reason, c));

/** Publishes a Top Sheet version. Returns the blockers when the first version cannot be published yet. */
export function publish(id: string, reason: string, draft: TopSheetDraft, paymentType: PaymentType): string[] {
	const r = registry.byId(id);
	if (!r) return [];
	const blockers = r.topSheets.length ? [] : topSheetBlockers(r);
	if (blockers.length) return blockers;
	registry.act(id, (c, ctx) => {
		c.paymentType = paymentType;
		publishTopSheet(c, reason, ctx, draft);
	});
	return [];
}

/** The estimate as it would be published with the given edits */
export function previewEstimate(id: string, draft: TopSheetDraft) {
	const r = registry.byId(id);
	return r ? applyDraft(estimateForRequest(r), draft) : null;
}

export const resubmit = (id: string) => registry.act(id, (r, c) => resumeApproval(r, c));

export const closing = (id: string, item: string, value: boolean) => registry.act(id, (r) => hr.setClosing(r, item, value));

/** Closes the case when the checklist is complete; returns false otherwise */
export function close(id: string): boolean {
	const r = registry.byId(id);
	if (!r || !closingDone(r)) return false;
	registry.act(id, (c, ctx) => hr.closeByHr(c, ctx));
	return true;
}

export const issueCertificate = (id: string) => registry.act(id, (r, c) => hr.issueCertificate(r, c));
export const decideRecovery = (id: string, d: 'writeOff' | 'followUp') => registry.act(id, (r, c) => hr.decideRecovery(r, d, c));
export const withdrawal = (id: string, approve: boolean) => registry.act(id, (r, c) => decideWithdrawal(r, approve, c));
export const ackCorrection = (id: string) => registry.act(id, (r, c) => hr.acknowledgeCorrection(r, c));
export const nomineeDocument = (id: string, file: FileMeta) => registry.act(id, (r, c) => hr.addNomineeDocument(r, file, c));

/** Starts a case HR initiates (death, dismissal, discharge, termination, retirement) and returns its id */
export const start = (input: hr.StartInput) => registry.add((ctx) => hr.startHrCase(input, HR_NAME, ctx));
