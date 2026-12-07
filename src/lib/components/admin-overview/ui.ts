// Shared look for the Admin Overview cards: square, hairline border (Desk Page Pattern v3)
export const CARD = 'border border-border-default bg-surface p-5';
export const H = 'text-sm font-bold text-text-primary';
export const SUB = 'mt-0.5 text-xs text-text-muted';
export const REPORTS = '/offboarding-management/reports';
/** Address of a report, filtered (charts link here) */
export const reportHref = (report: string, filters: Record<string, string> = {}) =>
	`${REPORTS}?${new URLSearchParams({ report, ...filters }).toString()}`;
