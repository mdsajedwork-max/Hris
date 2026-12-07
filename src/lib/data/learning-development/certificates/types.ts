// Training certificates (FDD-02 §4.5). One per completed enrollment on a training that gives a certificate.
import type { DesignId, TrainingKind } from '../training/types';

export type CertStatus = 'pending' | 'issued' | 'revoked' | 'rejected';

export interface Certificate {
	id: string;
	/** CERT-YYYY-NNNNN; empty while pending */
	number: string;
	trainingId: string;
	employeeId: string;
	kind: TrainingKind;
	design: DesignId;
	status: CertStatus;
	completedAt: string;
	issuedAt?: string;
	/** 8-character verification code derived from number, learner, training and issue date */
	code?: string;
	/** Earlier numbers of this certificate (reissued) */
	replaced: string[];
	/** Why it was revoked or rejected */
	reason?: string;
	revokedAt?: string;
}

export type CertEventType = 'issued' | 'released' | 'rejected' | 'revoked' | 'reissued' | 'verified' | 'downloaded';

export interface CertEvent {
	id: string;
	at: string;
	by: string;
	type: CertEventType;
	certificateId: string;
	number: string;
	note?: string;
}

export const EVENT_LABEL: Record<CertEventType, string> = {
	issued: 'Issued',
	released: 'Released',
	rejected: 'Rejected',
	revoked: 'Revoked',
	reissued: 'Reissued',
	verified: 'Verified',
	downloaded: 'Downloaded'
};

export const CERT_STATUS_LABEL: Record<CertStatus, string> = {
	pending: 'Pending',
	issued: 'Issued',
	revoked: 'Revoked',
	rejected: 'Rejected'
};

export const DESIGNS: { id: DesignId; label: string; text: string }[] = [
	{ id: 'classic', label: 'Classic', text: 'Double border, serif title, gold seal' },
	{ id: 'modern', label: 'Modern', text: 'Colour band and dot matrix, clean type' },
	{ id: 'minimal', label: 'Minimal', text: 'Thin lines and plenty of white space' }
];
