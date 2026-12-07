// Engagement rules (D7, D10). Pure.
import type { Employee } from '../employees';
import { inAudience } from '../library/rules';
import type { Circular, Gift, Quote, Redemption } from './types';

/** Points a person has: earned from courses, less what is spent (approved or handed over) and held (pending) */
export function balance(earned: number, redemptions: Redemption[], personId: string) {
	const mine = redemptions.filter((r) => r.employeeId === personId);
	const redeemed = mine.filter((r) => r.status === 'approved' || r.status === 'fulfilled').reduce((n, r) => n + r.points, 0);
	const held = mine.filter((r) => r.status === 'pending').reduce((n, r) => n + r.points, 0);
	return { earned, redeemed, held, available: Math.max(0, earned - redeemed - held) };
}

/** Why a gift cannot be requested now, or '' when it can */
export function redeemBlock(g: Gift, available: number): string {
	if (!g.active) return 'Not available';
	if (g.stock <= 0) return 'Out of stock';
	if (available < g.points) return `Needs ${g.points - available} more points`;
	return '';
}

/** FR-9.12: active circulars addressed to this person, newest first */
export const circularsFor = (e: Pick<Employee, 'department' | 'category' | 'designation'>, circulars: Circular[]) =>
	circulars.filter((c) => c.active && inAudience(e, c.audience)).sort((a, b) => b.at.localeCompare(a.at));

/** One active quote per day, in order: the list cycles through every quote and then starts again */
export function quoteOfDay(quotes: Quote[], today: string): Quote | undefined {
	const live = quotes.filter((q) => q.active);
	if (!live.length) return undefined;
	const day = Math.floor(Date.parse(`${today}T00:00:00Z`) / 86_400_000);
	return live[((day % live.length) + live.length) % live.length];
}

export function giftErrors(g: Pick<Gift, 'name' | 'stock' | 'points'>): Record<string, string> {
	const e: Record<string, string> = {};
	if (!g.name.trim()) e.name = 'Enter a name';
	if (!Number.isInteger(Number(g.stock)) || Number(g.stock) < 0) e.stock = 'Stock is a whole number, 0 or more';
	if (!Number.isInteger(Number(g.points)) || Number(g.points) < 1) e.points = 'Points are a whole number, 1 or more';
	return e;
}
