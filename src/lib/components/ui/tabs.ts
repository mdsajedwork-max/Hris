// Tab helpers shared by L&D and Offboarding (Desk Page Pattern v3, hris-design-system.md Part 8); moved from learn/pill.ts
export const pill = (on: boolean) =>
	`rounded-lg px-3 py-1.5 text-xs font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 ${on ? 'bg-primary-soft text-primary' : 'text-text-secondary hover:bg-inset'}`;

// A filter inside a tab: a small segmented control, so it reads as a different level from the pill tabs above it
export const SEG = 'inline-flex h-10 items-stretch gap-0.5 rounded-lg bg-inset p-0.5';
export const seg = (on: boolean) =>
	`inline-flex items-center gap-1 rounded-md px-2.5 text-xs font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25 ${on ? 'bg-surface text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'}`;

// A page's main tabs (Courses & Trainings style): 56px, square, light blue with a 3px blue bar under the active one
export const mainTab = (on: boolean) =>
	`${pill(on)} inline-flex h-14 items-center gap-1 !rounded-none !px-4 border-b-[3px] ${on ? '!bg-primary-soft !text-primary border-primary' : 'border-transparent'}`;
/** The count after a main tab's label */
export const mainCount = (on: boolean) => (on ? 'text-primary/70' : 'text-text-muted');

/** The page's main action at the right end of the main tab row (P3): full row height, square */
export const ROW_ACTION =
	'inline-flex h-14 items-center gap-1.5 px-5 text-sm font-semibold text-white outline-none transition-colors focus-visible:ring-3 focus-visible:ring-primary/25';
export const rowAction = (tone: 'primary' | 'danger' = 'primary') =>
	`${ROW_ACTION} ${tone === 'danger' ? 'bg-status-absent hover:bg-status-absent/90' : 'bg-primary hover:bg-primary/90'}`;
