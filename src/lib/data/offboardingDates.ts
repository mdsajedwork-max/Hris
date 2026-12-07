// Date helpers for the offboarding SOP. Dates are stored as ISO strings
// ('yyyy-mm-dd' or full ISO datetime) and displayed as 'dd-Mon-yyyy'.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Bangladesh weekend is Friday + Saturday; public holidays come from this static list
export const WEEKEND_DAYS = [5, 6];
export const HOLIDAYS: string[] = [
	'2025-02-21',
	'2025-03-26',
	'2025-04-14',
	'2025-05-01',
	'2025-08-15',
	'2025-12-16',
	'2025-12-25',
	'2026-02-21',
	'2026-03-26',
	'2026-04-14',
	'2026-05-01',
	'2026-08-15',
	'2026-12-16',
	'2026-12-25'
];

function pad(n: number): string {
	return String(n).padStart(2, '0');
}

export function toIso(d: Date): string {
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function nowIso(): string {
	const d = new Date();
	return `${toIso(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function todayIso(): string {
	return toIso(new Date());
}

/** Parses 'yyyy-mm-dd', ISO datetime, or legacy 'dd-Mon-yyyy' into a local Date */
export function parseDate(s?: string): Date | null {
	if (!s) return null;
	const iso = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(s);
	if (iso) {
		return new Date(+iso[1], +iso[2] - 1, +iso[3], +(iso[4] ?? 0), +(iso[5] ?? 0), +(iso[6] ?? 0));
	}
	const legacy = /^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/.exec(s);
	if (legacy) {
		const m = MONTHS.indexOf(legacy[2]);
		if (m >= 0) return new Date(+legacy[3], m, +legacy[1]);
	}
	return null;
}

/** Date part only, as 'yyyy-mm-dd' */
export function dateOnly(s?: string): string | undefined {
	const d = parseDate(s);
	return d ? toIso(d) : undefined;
}

export function formatDate(s?: string): string {
	const d = parseDate(s);
	if (!d) return s || '—';
	return `${pad(d.getDate())}-${MONTHS[d.getMonth()]}-${d.getFullYear()}`;
}

export function formatDateTime(s?: string): string {
	const d = parseDate(s);
	if (!d) return s || '—';
	return `${formatDate(s)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function isWorkingDay(d: Date): boolean {
	return !WEEKEND_DAYS.includes(d.getDay()) && !HOLIDAYS.includes(toIso(d));
}

/** Adds n working days (n may be negative); n = 0 returns the same date */
export function addWorkingDays(from: string, n: number): string {
	const d = parseDate(from);
	if (!d) return from;
	const step = n < 0 ? -1 : 1;
	let left = Math.abs(n);
	while (left > 0) {
		d.setDate(d.getDate() + step);
		if (isWorkingDay(d)) left--;
	}
	return toIso(d);
}

/** Calendar-day offset from today, as 'yyyy-mm-dd' */
export function daysFromToday(n: number): string {
	const d = new Date();
	d.setDate(d.getDate() + n);
	return toIso(d);
}

export function isOverdue(due: string | undefined, today = todayIso()): boolean {
	const d = dateOnly(due);
	return !!d && today > d;
}

/** Weekend or listed public holiday */
export function isOffDay(iso: string): boolean {
	const d = parseDate(iso);
	return !!d && !isWorkingDay(d);
}

/** Last working day strictly before `iso` */
export function previousWorkingDay(iso: string): string {
	return addWorkingDays(iso, -1);
}

/** Working days after `from` up to and including `to` (0 when `to` is not after `from`) */
export function workingDaysBetween(from: string, to: string): number {
	const a = parseDate(from);
	const b = parseDate(to);
	if (!a || !b) return 0;
	let n = 0;
	const d = new Date(a);
	while (d < b) {
		d.setDate(d.getDate() + 1);
		if (isWorkingDay(d)) n++;
	}
	return n;
}

/** Calendar days from `fromIso` to `toIso` (negative when `toIso` is earlier) */
export function diffDays(fromIso: string, toIso: string): number {
	const a = parseDate(fromIso);
	const b = parseDate(toIso);
	if (!a || !b) return 0;
	const utc = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
	return Math.round((utc(b) - utc(a)) / 86400000);
}

/** Adds calendar days to an ISO date */
export function addCalendarDays(iso: string, n: number): string {
	const d = parseDate(iso);
	if (!d) return iso;
	d.setDate(d.getDate() + n);
	return toIso(d);
}

export function daysInMonth(iso: string): number {
	const d = parseDate(iso);
	return d ? new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() : 30;
}
