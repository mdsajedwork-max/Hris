// Month filter for the role boards: which cases belong to a month. Pure functions over ISO dates.
import { dateOnly, toIso } from '../offboardingDates';
import type { ExitRequest } from '../self-exit/types';
import { isActive } from './selectors';

/** 'yyyy-mm' */
export type YearMonth = string;

export const toYearMonth = (iso: string): YearMonth => iso.slice(0, 7);

export function shiftMonth(ym: YearMonth, delta: number): YearMonth {
	const [y, m] = ym.split('-').map(Number);
	return toYearMonth(toIso(new Date(y, m - 1 + delta, 1)));
}

export function monthLabel(ym: YearMonth): string {
	const [y, m] = ym.split('-').map(Number);
	return new Date(y, m - 1, 1).toLocaleString('en-GB', { month: 'long', year: 'numeric' });
}

/** The day a case counts as settled: payment date, otherwise the day it was closed */
const settledOn = (c: ExitRequest) => (c.withdrawn ? undefined : (c.payment?.paidOn ?? (c.closedAt ? dateOnly(c.closedAt) : undefined)));

/**
 * The current month shows every settlement still in progress plus the ones settled this month.
 * A past month shows the cases whose last working day or settlement fell in it.
 */
export function inMonth(c: ExitRequest, ym: YearMonth, currentMonth: YearMonth): boolean {
	const done = settledOn(c);
	if (done && toYearMonth(done) === ym) return true;
	if (ym === currentMonth) return isActive(c);
	return toYearMonth(c.lastDay) === ym;
}
