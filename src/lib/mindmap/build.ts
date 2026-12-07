// Shared by the L&D and the offboarding mind maps: shape helpers and the builder that turns a tree plus a table of
// targets and hand-overs into what MindMap.svelte draws. The trees live in each module's own data file.

export type MapKind = 'root' | 'panel' | 'page' | 'part' | 'action' | 'system' | 'decision' | 'outcome';

export interface MapNode {
	id: string;
	label: string;
	kind: MapKind;
	/** One line shown when the node is picked */
	note?: string;
	/** Who acts, for action and decision steps */
	who?: string;
	children?: MapNode[];
	/** The screen it stands for: an address, the role to act as, and optionally a demo state that seeds the data
	 * (its own address then wins). Filled by `buildMap` from the targets. */
	href?: string;
	role?: string;
	demo?: string;
}

export interface MapLink {
	from: MapNode;
	to: MapNode;
	label: string;
}

/** [address under the module's base, demo state, role to act as (else the panel's, else the nearest above)] */
export type Target = [address?: string, demo?: string, role?: string];

export interface MapSpec {
	/** Shown in the console when a hand-over names a shape that is not there */
	name: string;
	/** Prefix of every target address */
	base: string;
	/** Targets by label, or `parent / label` where a label repeats */
	targets: Record<string, Target>;
	/** The role each panel acts as, by panel label */
	panelRoles: Record<string, string>;
	/** [from, to, label] with shapes named as in `targets` */
	handovers: [string, string, string][];
}

export interface BuiltMap {
	root: MapNode;
	/** Each shape's parent, for opening the branch down to a link's other end */
	parent: Map<string, MapNode>;
	links: MapLink[];
	/** Panel › page names above a shape, for the details card */
	trail: (x: MapNode) => string;
}

/** Shape helpers with their own id counter, so each map numbers its shapes from 0 */
export function mapKit() {
	let n = 0;
	const node = (kind: MapKind, label: string, children: MapNode[] = [], extra: Partial<MapNode> = {}): MapNode => ({ id: `n${n++}`, label, kind, children, ...extra });
	return {
		node,
		panel: (l: string, c: MapNode[], note?: string) => node('panel', l, c, { note }),
		page: (l: string, c: MapNode[] = [], note?: string) => node('page', l, c, { note }),
		part: (l: string, c: MapNode[] = [], note?: string) => node('part', l, c, { note }),
		act: (l: string, who: string, c: MapNode[] = [], note?: string) => node('action', l, c, { who, note }),
		sys: (l: string, c: MapNode[] = [], note?: string) => node('system', l, c, { note }),
		dec: (l: string, who: string, c: MapNode[] = [], note?: string) => node('decision', l, c, { who, note }),
		out: (l: string, c: MapNode[] = [], note?: string) => node('outcome', l, c, { note })
	};
}

/** Gives every shape under a panel a screen (its own target, else the nearest one above it, without the demo) and
 * resolves the hand-overs between flows */
export function buildMap(root: MapNode, spec: MapSpec): BuiltMap {
	const keyed = new Map<string, MapNode>();
	const parent = new Map<string, MapNode>();
	(function fill(x: MapNode, up: MapNode | undefined, role: string | undefined, href: string | undefined) {
		if (up) parent.set(x.id, up);
		for (const k of [x.label, `${up?.label} / ${x.label}`]) keyed.set(k, keyed.has(k) && keyed.get(k) !== x ? (null as never) : x);
		const [h, demo, r] = spec.targets[`${up?.label} / ${x.label}`] ?? spec.targets[x.label] ?? [];
		role = r ?? spec.panelRoles[x.label] ?? role;
		href = h ? `${spec.base}${h}` : href;
		if (role && href) Object.assign(x, { role, href });
		if (demo) x.demo = demo;
		for (const c of x.children ?? []) fill(c, x, role, href);
	})(root, undefined, undefined, undefined);

	const links = spec.handovers.flatMap(([a, b, label]) => {
		const from = keyed.get(a);
		const to = keyed.get(b);
		if (!from || !to) {
			console.warn(`${spec.name} map link not found: ${!from ? a : b}`);
			return [];
		}
		return [{ from, to, label }];
	});

	const trail = (x: MapNode) => {
		const names: string[] = [];
		for (let p = parent.get(x.id); p && p.kind !== 'root'; p = parent.get(p.id)) if (p.kind === 'panel' || p.kind === 'page') names.unshift(p.label);
		return names.join(' › ');
	};

	return { root, parent, links, trail };
}

export const KIND_LABEL: Record<MapKind, string> = {
	root: 'Module',
	panel: 'Panel',
	page: 'Menu page',
	part: 'Section / tab',
	action: 'User action',
	system: 'System does',
	decision: 'Decision',
	outcome: 'Result'
};
