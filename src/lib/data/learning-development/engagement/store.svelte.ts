// Engagement content, redemptions and library favorites, kept in local storage (design D10). Gift images live in the media store.
import { nowIso, todayIso } from '../../offboardingDates';
import { readJson, writeJson } from '../../self-exit/storage';
import { deleteFile } from '../media';
import { ACTOR } from '../training/types';
import { redeemBlock } from './rules';
import { seedCirculars, seedFaqs, seedGifts, seedQuotes } from './seed';
import type { Circular, Faq, Gift, Quote, Redemption } from './types';

const KEY = 'ld-engagement-v4';

interface Collections {
	gifts: Gift[];
	faqs: Faq[];
	circulars: Circular[];
	quotes: Quote[];
}
type Kind = keyof Collections;

interface Stored extends Collections {
	redemptions: Redemption[];
	/** Library item ids starred, per person */
	favorites: Record<string, string[]>;
}

const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

class EngagementStore {
	gifts = $state<Gift[]>([]);
	faqs = $state<Faq[]>([]);
	circulars = $state<Circular[]>([]);
	quotes = $state<Quote[]>([]);
	redemptions = $state<Redemption[]>([]);
	favorites = $state<Record<string, string[]>>({});
	private loaded = false;

	private save() {
		writeJson(KEY, $state.snapshot({ gifts: this.gifts, faqs: this.faqs, circulars: this.circulars, quotes: this.quotes, redemptions: this.redemptions, favorites: this.favorites }));
	}

	load() {
		if (this.loaded) return;
		const d = readJson<Stored>(KEY);
		const ok = d && Array.isArray(d.gifts) && Array.isArray(d.redemptions);
		this.gifts = ok ? d.gifts : seedGifts();
		this.faqs = ok ? (d.faqs ?? []) : seedFaqs();
		this.circulars = ok ? (d.circulars ?? []) : seedCirculars(todayIso());
		this.quotes = ok ? (d.quotes ?? []) : seedQuotes();
		this.redemptions = ok ? d.redemptions : [];
		this.favorites = ok ? (d.favorites ?? {}) : {};
		this.loaded = true;
	}

	/** Dev simulator: back to the sample content, no redemptions or favorites */
	reset() {
		for (const g of this.gifts) if (g.imageId) deleteFile(g.imageId);
		writeJson(KEY, null);
		this.loaded = false;
		this.load();
	}

	// --- Content (admin) -------------------------------------------------------------------------

	/** Adds (no id) or replaces an item of a collection; returns its id */
	upsert<K extends Kind>(kind: K, item: Collections[K][number]): string {
		const list = this[kind] as Collections[K][number][];
		const id = item.id || uid(kind.slice(0, 3));
		const i = list.findIndex((x) => x.id === id);
		const next = { ...item, id };
		if (i < 0) list.push(next);
		else {
			const prevImage = kind === 'gifts' ? (list[i] as Gift).imageId : undefined;
			if (prevImage && prevImage !== (next as Gift).imageId) deleteFile(prevImage);
			list[i] = next;
		}
		this.save();
		return id;
	}

	toggle(kind: Kind, id: string) {
		const x = (this[kind] as { id: string; active: boolean }[]).find((y) => y.id === id);
		if (!x) return;
		x.active = !x.active;
		this.save();
	}

	/** A gift with redemptions is kept (deactivate it instead), so their history stays readable */
	remove(kind: Kind, id: string): string {
		if (kind === 'gifts' && this.redemptions.some((r) => r.giftId === id)) return 'Has redemptions; deactivate it instead';
		const list = this[kind] as { id: string; imageId?: string }[];
		const i = list.findIndex((x) => x.id === id);
		if (i < 0) return '';
		if (list[i].imageId) deleteFile(list[i].imageId!);
		list.splice(i, 1);
		this.save();
		return '';
	}

	giftById = (id: string) => this.gifts.find((g) => g.id === id);

	// --- Redemptions (FR-8.4, 9.9) ---------------------------------------------------------------

	/** The learner asks for a gift; its points are held until L&D decides */
	requestRedeem(employeeId: string, giftId: string, available: number): boolean {
		const g = this.giftById(giftId);
		if (!g || redeemBlock(g, available)) return false;
		this.redemptions.push({ id: uid('red'), employeeId, giftId, points: g.points, at: nowIso(), status: 'pending' });
		this.save();
		return true;
	}

	/** Approve spends the points and takes one from stock; refused when the stock ran out meanwhile */
	approve(id: string): string {
		const r = this.redemptions.find((x) => x.id === id && x.status === 'pending');
		const g = r && this.giftById(r.giftId);
		if (!r || !g) return '';
		if (g.stock <= 0) return 'Out of stock: reject it or add stock first';
		g.stock--;
		Object.assign(r, { status: 'approved', decision: { by: ACTOR, at: nowIso() } });
		this.save();
		return '';
	}

	/** Reject releases the held points */
	reject(id: string, reason: string) {
		const r = this.redemptions.find((x) => x.id === id && x.status === 'pending');
		if (!r || !reason.trim()) return;
		Object.assign(r, { status: 'rejected', decision: { by: ACTOR, at: nowIso(), note: reason.trim() } });
		this.save();
	}

	fulfil(id: string) {
		const r = this.redemptions.find((x) => x.id === id && x.status === 'approved');
		if (!r) return;
		Object.assign(r, { status: 'fulfilled', decision: { ...r.decision!, at: nowIso() } });
		this.save();
	}

	// --- Library favorites (FR-9.11) -------------------------------------------------------------

	isFavorite = (personId: string, itemId: string) => (this.favorites[personId] ?? []).includes(itemId);

	toggleFavorite(personId: string, itemId: string) {
		const mine = this.favorites[personId] ?? [];
		this.favorites[personId] = mine.includes(itemId) ? mine.filter((x) => x !== itemId) : [...mine, itemId];
		this.save();
	}
}

export const engagementStore = new EngagementStore();
