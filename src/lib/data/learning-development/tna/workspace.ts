// The one Training Needs Analysis page (ld-tna-one-page): its address model. `view` alone names the place; the section and the
// stage come from it, so a link can never point at a stage and a view that disagree. Old Training Needs and TNA Cycles addresses map here.
import type { Cycle } from './types';

export const MASTER_VIEWS = ['level', 'cluster', 'lister'] as const;
export const CYCLE_VIEWS = ['cycles', 'setup', 'review', 'mdps', 'dashboard', 'demand', 'calendar', 'plan', 'delivery'] as const;
export type View = (typeof MASTER_VIEWS)[number] | (typeof CYCLE_VIEWS)[number];
export type Section = 'master' | 'cycles';
export type Stage = 'setup' | 'collect' | 'plan' | 'deliver';
export const VIEWS: readonly View[] = [...MASTER_VIEWS, ...CYCLE_VIEWS];

/** The cycle's work in the doc's order (§3): each stage and its views */
export const STAGES: { id: Stage; label: string; views: View[] }[] = [
	{ id: 'setup', label: 'Setup', views: ['setup'] },
	{ id: 'collect', label: 'Collect', views: ['review', 'mdps', 'dashboard', 'demand'] },
	{ id: 'plan', label: 'Plan', views: ['calendar', 'plan'] },
	{ id: 'deliver', label: 'Deliver', views: ['delivery'] }
];

export const VIEW_LABEL: Record<View, string> = {
	level: 'Levels',
	cluster: 'Clusters',
	lister: 'Course & training lister',
	cycles: 'All cycles',
	setup: 'Setup',
	review: 'HR review',
	mdps: 'MDPs',
	dashboard: 'Dashboard',
	demand: 'Demand',
	calendar: 'Calendar',
	plan: 'Plan',
	delivery: 'Delivery'
};

/** Why a stage is not open yet */
export const LOCKED: Record<Exclude<Stage, 'setup'>, { title: string; text: string }> = {
	collect: { title: 'Collecting opens once the cycle is published', text: 'Publish the cycle in Setup. Employees then fill their MDPs, supervisors decide, and HR reviews them here.' },
	plan: { title: 'Planning opens once the cycle is closed', text: 'Close the cycle in Setup once HR review is done. Then plan the year on the calendar and build batches from the approved demand.' },
	deliver: { title: 'Delivery opens once the cycle is closed', text: 'Close the cycle and plan its batches first. Delivery then follows attendance, completions and cost.' }
};

export const isView = (v: string | null): v is View => !!v && (VIEWS as readonly string[]).includes(v);
export const sectionOf = (v: View): Section => ((MASTER_VIEWS as readonly string[]).includes(v) ? 'master' : 'cycles');
export const stageOf = (v: View): Stage | null => STAGES.find((s) => s.views.includes(v))?.id ?? null;
export const stageOpen = (s: Stage, status: Cycle['status']) => s === 'setup' || (s === 'collect' ? status !== 'draft' : status === 'closed');

/** Where a cycle opens without a view: what its status calls for next */
export const landing = (c: Pick<Cycle, 'status'>): View => (c.status === 'draft' ? 'setup' : c.status === 'published' ? 'review' : 'calendar');

/** The cycle the page opens on: the Published one, else the latest Closed, else the latest Draft */
export function defaultCycle<T extends Pick<Cycle, 'status' | 'period'>>(cycles: T[]): T | undefined {
	const newest = [...cycles].sort((a, b) => b.period.localeCompare(a.period));
	return newest.find((c) => c.status === 'published') ?? newest.find((c) => c.status === 'closed') ?? newest[0];
}

export interface Place<C> {
	section: Section;
	view: View;
	cycle?: C;
	stage: Stage | null;
	/** The address named a cycle that no longer exists */
	missing: boolean;
}

/** The place an address names, filling in the default cycle and its landing view */
export function resolve<C extends Pick<Cycle, 'id' | 'status' | 'period'>>(p: URLSearchParams, cycles: C[]): Place<C> {
	const raw = p.get('view');
	const asked = isView(raw) ? raw : undefined;
	if (asked && sectionOf(asked) === 'master') return { section: 'master', view: asked, stage: null, missing: false };
	const id = p.get('cycle');
	const named = id ? cycles.find((c) => c.id === id) : undefined;
	const list = { section: 'cycles' as const, view: 'cycles' as const, stage: null, missing: !!id && !named };
	if (asked === 'cycles' || (id && !named)) return list;
	const cycle = named ?? defaultCycle(cycles);
	if (!cycle) return list;
	const view = asked ?? landing(cycle);
	return { section: 'cycles', view, cycle, stage: stageOf(view), missing: false };
}

const query = (q: URLSearchParams) => (q.toString() ? `?${q}` : '');

/** Old Training Needs address (`/needs?tab=…`) → the TNA page's search */
export function legacyNeeds(p: URLSearchParams): string {
	const tab = p.get('tab');
	const q = new URLSearchParams();
	if (tab === 'demand') {
		q.set('view', 'demand');
		for (const k of ['cycle', 'folder']) if (p.get(k)) q.set(k, p.get(k)!);
	} else q.set('view', ['level', 'cluster', 'lister'].includes(tab ?? '') ? tab! : 'level');
	return query(q);
}

/** Old TNA Cycles address (`/tna-cycles?cycle=…&view=…`) → the TNA page's search; no view means the cycle's landing */
export function legacyCycles(p: URLSearchParams): string {
	// Everything else (an open MDP, filters, a course) carries over as it was
	const q = new URLSearchParams(p);
	const view = p.get('view');
	if (view === 'report') (q.set('view', 'demand'), q.set('show', 'report'));
	else if (!view || view === 'cycles' || !(CYCLE_VIEWS as readonly string[]).includes(view)) q.delete('view');
	return query(q);
}
