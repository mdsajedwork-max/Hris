// Pure certificate rules: who gets one, the number and code, which design, and what a verification says.
import { hash } from '../progress/simulate';
import { progressKey, type Progress } from '../progress/types';
import type { Category, DesignId, Training } from '../training/types';
import type { Certificate, CertEvent } from './types';

export const givesCertificate = (t: Training) => (t.kind === 'elearning' ? t.flags.certificate : t.certified);

/** The training's own design, else its category's, else Classic */
export const designFor = (t: Training, categories: Category[]): DesignId => t.certificateDesign ?? categories.find((c) => c.id === t.categoryId)?.certificateDesign ?? 'classic';

export const certNumber = (seq: number, at: string) => `CERT-${at.slice(0, 4)}-${String(seq).padStart(5, '0')}`;

/** Derived from the details it certifies, so a changed record no longer matches its code */
export const certCode = (c: Pick<Certificate, 'number' | 'employeeId' | 'trainingId' | 'issuedAt'>) =>
	hash(`${c.number}|${c.employeeId}|${c.trainingId}|${c.issuedAt ?? ''}`).toString(16).toUpperCase().padStart(8, '0').slice(-8);

/** Gives a certificate its number, date and code */
export function issue(c: Certificate, seq: number, at: string): Certificate {
	const number = certNumber(seq, at);
	const next = { ...c, status: 'issued' as const, number, issuedAt: at };
	return { ...next, code: certCode(next) };
}

const eid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const event = (type: CertEvent['type'], c: Certificate, by: string, at: string, note?: string): CertEvent => ({ id: eid('ev'), at, by, type, certificateId: c.id, number: c.number, note });

/**
 * Every completed enrollment on a certificate training gets exactly one certificate:
 * issued at completion when the training issues automatically, otherwise pending review.
 */
export function syncCertificates(trainings: Training[], categories: Category[], records: Record<string, Progress>, certs: Certificate[], seq: number, by: string) {
	const have = new Set(certs.map((c) => progressKey(c.trainingId, c.employeeId)));
	const added: Certificate[] = [];
	const events: CertEvent[] = [];
	for (const t of trainings) {
		if (!givesCertificate(t) || (t.status !== 'published' && t.status !== 'archived')) continue;
		for (const id of t.participants) {
			const p = records[progressKey(t.id, id)];
			if (!p || p.status !== 'completed' || have.has(progressKey(t.id, id))) continue;
			const completedAt = p.completedAt ?? new Date().toISOString().slice(0, 10);
			const base: Certificate = { id: eid('cert'), number: '', trainingId: t.id, employeeId: id, kind: t.kind, design: designFor(t, categories), status: 'pending', completedAt, replaced: [] };
			if (t.certificateIssue === 'auto') {
				const c = issue(base, ++seq, completedAt);
				added.push(c);
				events.push(event('issued', c, 'System', completedAt, 'Issued automatically on completion'));
			} else added.push(base);
		}
	}
	return { added, events, seq };
}

export type Verdict =
	| { kind: 'valid'; c: Certificate }
	| { kind: 'revoked'; c: Certificate }
	| { kind: 'replaced'; c: Certificate; by: string }
	| { kind: 'altered'; c: Certificate }
	| { kind: 'notfound' };

/** Looks a certificate up by number, earlier number or code, and checks its details still produce its code */
export function verifyCertificate(query: string, certs: Certificate[]): Verdict {
	const q = query.trim().toUpperCase();
	if (!q) return { kind: 'notfound' };
	const live = certs.filter((c) => c.status === 'issued' || c.status === 'revoked');
	const old = live.find((c) => c.replaced.includes(q));
	if (old) return { kind: 'replaced', c: old, by: old.number };
	const c = live.find((x) => x.number === q || x.code === q);
	if (!c) return { kind: 'notfound' };
	if (c.code !== certCode(c)) return { kind: 'altered', c };
	return c.status === 'revoked' ? { kind: 'revoked', c } : { kind: 'valid', c };
}
