// Certificates and their activity log, kept in local storage. Created from completions (see rules.syncCertificates).
import { nowIso } from '../../offboardingDates';
import { readJson, writeJson } from '../../self-exit/storage';
import { progressStore } from '../progress/store.svelte';
import { trainingStore } from '../training/store.svelte';
import { ACTOR } from '../training/types';
import { certCode, event, issue, syncCertificates, verifyCertificate, type Verdict } from './rules';
import type { Certificate, CertEvent } from './types';

const KEY = 'ld-certificates-v7';

interface Stored {
	certs: Certificate[];
	events: CertEvent[];
	seq: number;
}

class CertificateStore {
	certs = $state<Certificate[]>([]);
	events = $state<CertEvent[]>([]);
	seq = $state(0);
	private loaded = false;

	private save() {
		writeJson(KEY, $state.snapshot({ certs: this.certs, events: this.events, seq: this.seq }));
	}

	/** Loads once, then gives every new completion on a certificate training its certificate */
	ensure() {
		if (!this.loaded) {
			const d = readJson<Stored>(KEY);
			if (d && Array.isArray(d.certs) && Array.isArray(d.events)) {
				this.certs = d.certs;
				this.events = d.events;
				this.seq = d.seq ?? 0;
			}
			this.loaded = true;
		}
		progressStore.ensure();
		const r = syncCertificates(trainingStore.trainings, trainingStore.categories, progressStore.records, $state.snapshot(this.certs) as Certificate[], this.seq, ACTOR);
		if (!r.added.length) return;
		this.certs.push(...r.added);
		this.events.push(...r.events);
		this.seq = r.seq;
		this.save();
	}

	byId = (id: string) => this.certs.find((c) => c.id === id);

	private log(type: CertEvent['type'], c: Certificate, note?: string) {
		this.events.push(event(type, $state.snapshot(c) as Certificate, ACTOR, nowIso(), note));
	}

	/** Pending -> Issued, dated now */
	release(id: string) {
		const i = this.certs.findIndex((c) => c.id === id && c.status === 'pending');
		if (i < 0) return;
		this.certs[i] = issue($state.snapshot(this.certs[i]) as Certificate, ++this.seq, nowIso());
		this.log('released', this.certs[i]);
		this.save();
	}

	releaseAll(ids: string[]) {
		for (const id of ids) this.release(id);
	}

	/** Pending -> Rejected; a reason is required */
	reject(id: string, reason: string) {
		const c = this.byId(id);
		if (!c || c.status !== 'pending' || !reason.trim()) return;
		c.status = 'rejected';
		c.reason = reason.trim();
		this.log('rejected', c, c.reason);
		this.save();
	}

	/** Issued -> Revoked; a reason is required */
	revoke(id: string, reason: string) {
		const c = this.byId(id);
		if (!c || c.status !== 'issued' || !reason.trim()) return;
		c.status = 'revoked';
		c.reason = reason.trim();
		c.revokedAt = nowIso();
		this.log('revoked', c, c.reason);
		this.save();
	}

	/** A new number, date and code; the old number now verifies as replaced */
	reissue(id: string) {
		const i = this.certs.findIndex((c) => c.id === id && (c.status === 'issued' || c.status === 'revoked'));
		if (i < 0) return;
		const old = $state.snapshot(this.certs[i]) as Certificate;
		const next = issue({ ...old, replaced: [...old.replaced, old.number], reason: undefined, revokedAt: undefined }, ++this.seq, nowIso());
		this.certs[i] = next;
		this.log('reissued', next, `Replaces ${old.number}`);
		this.save();
	}

	/** Checks a number or code; existing certificates get a Verified entry in the log */
	verify(query: string): Verdict {
		const v = verifyCertificate(query, $state.snapshot(this.certs) as Certificate[]);
		if (v.kind !== 'notfound') {
			const c = this.byId(v.c.id)!;
			this.log('verified', c, v.kind === 'valid' ? 'Valid' : v.kind === 'revoked' ? 'Revoked' : v.kind === 'replaced' ? `Old number ${query.trim().toUpperCase()}` : 'Altered');
			this.save();
		}
		return v;
	}

	download(id: string) {
		const c = this.byId(id);
		if (!c || (c.status !== 'issued' && c.status !== 'revoked')) return;
		this.log('downloaded', c);
		this.save();
	}

	/** Dev simulator: start over (certificates are recreated from current completions) */
	reset() {
		this.certs = [];
		this.events = [];
		this.seq = 0;
		this.ensure();
	}

	/** True when the stored details still produce the code (tamper check for the view) */
	intact = (c: Certificate) => !c.code || c.code === certCode(c);
}

export const certificateStore = new CertificateStore();
// A learner finishing a course gets its certificate at once (or into the review queue)
progressStore.onComplete = () => certificateStore.ensure();
