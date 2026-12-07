<!-- Mind map canvas shared by the L&D and offboarding maps: a full-screen canvas of its own (no app frame; see the
	 root layout). Drag the board to move, scroll or use the buttons to zoom, click a shape to open or close it and read
	 about it. Shapes tell the step type: user actions, what the system does, decisions and results. The tree, targets
	 and hand-overs come from the module's own data file through `buildMap` ($lib/mindmap/build.ts). -->
<script lang="ts">
	import { onMount, untrack, type Snippet } from 'svelte';
	import { ArrowLeft, ArrowRight, ChevronsDownUp, ExternalLink, Shuffle, ChevronsUpDown, Maximize2, Minus, Plus, Search, X } from '@lucide/svelte';
	import { KIND_LABEL, type BuiltMap, type MapKind, type MapNode } from './build';
	import { matchScore } from './search';

	interface Props {
		map: BuiltMap;
		/** Heading and tab title, e.g. "Learning & Development" */
		title: string;
		/** Browser tab title */
		tabTitle: string;
		back: { href: string; label: string };
		/** Act as the shape's role before its screen opens (a demo state switches by itself too) */
		actAs: (x: MapNode) => void;
		/** The address that opens a demo state */
		demoHref: (id: string) => string;
		roleLabel: (role: string) => string;
		/** Extra buttons at the start of the toolbar (the L&D map's tour) */
		actions?: Snippet;
	}
	const { map, title, tabTitle, back, actAs, demoHref, roleLabel, actions }: Props = $props();
	// The map is fixed for the life of the page, so it is read once
	const { root, parent: PARENT, links: LINKS, trail } = untrack(() => map);

	// --- What is open ------------------------------------------------------------------------
	const all: MapNode[] = [];
	const depthOf = new Map<string, number>();
	(function walk(x: MapNode, d: number) {
		all.push(x);
		depthOf.set(x.id, d);
		x.children?.forEach((c) => walk(c, d + 1));
	})(root, 0);
	const hasKids = (x: MapNode) => !!x.children?.length;
	const deeperThan = (d: number) => new Set(all.filter((x) => (depthOf.get(x.id) ?? 0) >= d && hasKids(x)).map((x) => x.id));
	// Starts with the three panels and their menu pages; everything under a page closed
	// ?expand=all (the map tour, ld-full-journey-guide) opens with nothing closed
	let closed = $state(typeof location !== 'undefined' && new URLSearchParams(location.search).get('expand') === 'all' ? new Set<string>() : deeperThan(2));
	function toggle(x: MapNode) {
		if (!hasKids(x)) return;
		const s = new Set(closed);
		if (s.has(x.id)) s.delete(x.id);
		else s.add(x.id);
		closed = s;
	}

	// --- Shapes ------------------------------------------------------------------------------
	const SIZE: Record<MapKind, [number, number]> = {
		root: [160, 160],
		panel: [180, 76],
		page: [210, 62],
		part: [210, 48],
		action: [220, 54],
		system: [220, 50],
		decision: [230, 96],
		outcome: [210, 46]
	};
	const COLOR: Record<MapKind, string> = {
		root: '#2563eb',
		panel: '#7c3aed',
		page: '#2563eb',
		part: '#64748b',
		action: '#0284c7',
		system: '#16a34a',
		decision: '#d97706',
		outcome: '#94a3b8'
	};
	const FILL: Record<MapKind, string> = {
		root: '#2563eb',
		panel: '#7c3aed',
		page: '#eff6ff',
		part: '#f8fafc',
		action: '#e0f2fe',
		system: '#dcfce7',
		decision: '#fef3c7',
		outcome: '#ffffff'
	};
	const COL = 290;
	const GAP = 18;

	function lines(label: string, kind: MapKind) {
		const max = kind === 'root' ? 13 : kind === 'decision' ? 19 : 27;
		const out: string[] = [];
		let cur = '';
		for (const w of label.split(' ')) {
			if (cur && (cur + ' ' + w).length > max) {
				out.push(cur);
				cur = w;
			} else cur = cur ? `${cur} ${w}` : w;
		}
		if (cur) out.push(cur);
		return out.slice(0, 3);
	}

	// --- Layout: a tidy tree growing to the right -------------------------------------------
	interface Placed {
		x: MapNode;
		cx: number;
		cy: number;
		w: number;
		h: number;
		parent?: Placed;
	}
	const placed = $derived.by(() => {
		const out: Placed[] = [];
		const open = (x: MapNode) => hasKids(x) && !closed.has(x.id);
		const heightOf = (x: MapNode): number => {
			const own = SIZE[x.kind][1];
			if (!open(x)) return own;
			return Math.max(own, x.children!.reduce((n, c, i) => n + heightOf(c) + (i ? GAP : 0), 0));
		};
		const place = (x: MapNode, depth: number, top: number, parent?: Placed) => {
			const [w, h] = SIZE[x.kind];
			const total = heightOf(x);
			const p: Placed = { x, cx: depth * COL, cy: top + total / 2, w, h, parent };
			out.push(p);
			if (open(x)) {
				const kids = x.children!.reduce((n, c, i) => n + heightOf(c) + (i ? GAP : 0), 0);
				let y = top + (total - kids) / 2;
				for (const c of x.children!) {
					place(c, depth + 1, y, p);
					y += heightOf(c) + GAP;
				}
			}
		};
		place(root, 0, 0);
		return out;
	});

	function outline(p: Placed) {
		const hw = p.w / 2;
		const hh = p.h / 2;
		switch (p.x.kind) {
			case 'panel':
				return `M${-hw + 20},${-hh} L${hw - 20},${-hh} L${hw},0 L${hw - 20},${hh} L${-hw + 20},${hh} L${-hw},0 Z`;
			case 'action':
				return `M${-hw + 16},${-hh} L${hw},${-hh} L${hw - 16},${hh} L${-hw},${hh} Z`;
			case 'decision':
				return `M0,${-hh} L${hw},0 L0,${hh} L${-hw},0 Z`;
			default:
				return '';
		}
	}
	function edge(p: Placed) {
		const a = p.parent!;
		const x1 = a.cx + a.w / 2 + 11;
		const x2 = p.cx - p.w / 2 - 2;
		const mx = (x1 + x2) / 2;
		return `M${x1},${a.cy} C${mx},${a.cy} ${mx},${p.cy} ${x2},${p.cy}`;
	}

	// --- Hand-overs to other flows (dashed arrows when both ends show) ----------------------
	const LINK = '#e11d48';
	let showLinks = $state(true);
	const at = $derived(new Map(placed.map((p) => [p.x.id, p])));
	const drawn = $derived(showLinks ? LINKS.filter((l) => at.has(l.from.id) && at.has(l.to.id)) : []);
	const linkCount = (x: MapNode) => LINKS.filter((l) => l.from === x || l.to === x).length;
	function curve(a: Placed, b: Placed) {
		const right = b.cx >= a.cx;
		const [sx, sy] = [a.cx + (right ? a.w / 2 : -a.w / 2), a.cy];
		const [ex, ey] = [b.cx - b.w / 2 - 4, b.cy];
		const bend = Math.max(160, Math.abs(ex - sx) / 3);
		const [c1x, c2x] = [sx + (right ? bend : -bend), ex - bend];
		// Mid point of the curve, for its label
		const mx = (sx + 3 * c1x + 3 * c2x + ex) / 8;
		const my = (sy + 3 * sy + 3 * ey + ey) / 8;
		return { d: `M${sx},${sy} C${c1x},${sy} ${c2x},${ey} ${ex},${ey}`, mx, my };
	}
	/** The picked shape's hand-over ends hidden in a closed branch: the nearest shown shape above each one glows */
	const toOpen = $derived.by(() => {
		const ids = new Set<string>();
		if (!picked || !showLinks) return ids;
		for (const l of LINKS) {
			const other = l.from === picked ? l.to : l.to === picked ? l.from : null;
			let x = other;
			while (x && !at.has(x.id)) x = PARENT.get(x.id) ?? null;
			if (x && x !== other) ids.add(x.id);
		}
		return ids;
	});

	/** Opens the branch down to a shape, picks it and centres it */
	function reveal(x: MapNode) {
		const s = new Set(closed);
		for (let p = PARENT.get(x.id); p; p = PARENT.get(p.id)) s.delete(p.id);
		closed = s;
		picked = x;
		requestAnimationFrame(() => {
			const p = at.get(x.id);
			const r = board?.getBoundingClientRect();
			if (p && r) view = { ...view, x: r.width / 2 - p.cx * view.k, y: r.height / 2 - p.cy * view.k };
		});
	}

	// --- Board: pan and zoom with plain listeners (wheel must not be passive) ---------------
	let board = $state<HTMLDivElement>();
	let view = $state({ x: 80, y: 0, k: 0.8 });
	let drag: { sx: number; sy: number; vx: number; vy: number; moved: boolean } | null = null;
	/** Set when the last press moved the board, so its click is not taken as a click on a shape */
	let dragged = false;

	function zoomAt(f: number, cx?: number, cy?: number) {
		const r = board?.getBoundingClientRect();
		const px = cx ?? (r ? r.width / 2 : 0);
		const py = cy ?? (r ? r.height / 2 : 0);
		const k = Math.min(2.5, Math.max(0.15, view.k * f));
		view = { k, x: px - ((px - view.x) * k) / view.k, y: py - ((py - view.y) * k) / view.k };
	}
	function fit() {
		if (!board || !placed.length) return;
		const r = board.getBoundingClientRect();
		const xs = placed.flatMap((p) => [p.cx - p.w / 2, p.cx + p.w / 2 + 14]);
		const ys = placed.flatMap((p) => [p.cy - p.h / 2, p.cy + p.h / 2]);
		const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
		const k = Math.min(1.3, Math.max(0.15, Math.min((r.width - 120) / (x1 - x0), (r.height - 160) / (y1 - y0))));
		view = { k, x: (r.width - (x1 - x0) * k) / 2 - x0 * k, y: (r.height - (y1 - y0) * k) / 2 - y0 * k };
	}

	onMount(() => {
		const el = board!;
		const onWheel = (e: WheelEvent) => {
			e.preventDefault();
			const r = el.getBoundingClientRect();
			zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
		};
		const onDown = (e: MouseEvent) => {
			if (e.button !== 0) return;
			drag = { sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y, moved: false };
			dragged = false;
		};
		const onMove = (e: MouseEvent) => {
			if (!drag) return;
			const dx = e.clientX - drag.sx;
			const dy = e.clientY - drag.sy;
			if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
			drag.moved = true;
			view = { ...view, x: drag.vx + dx, y: drag.vy + dy };
		};
		const onUp = () => {
			dragged = !!drag?.moved;
			drag = null;
		};
		// The map tour asks for everything open and fitted
		const onExpand = () => ((closed = new Set()), requestAnimationFrame(fit));
		window.addEventListener('map:expand', onExpand);
		el.addEventListener('wheel', onWheel, { passive: false });
		el.addEventListener('mousedown', onDown);
		window.addEventListener('mousemove', onMove);
		window.addEventListener('mouseup', onUp);
		requestAnimationFrame(fit);
		return () => {
			window.removeEventListener('map:expand', onExpand);
			el.removeEventListener('wheel', onWheel);
			el.removeEventListener('mousedown', onDown);
			window.removeEventListener('mousemove', onMove);
			window.removeEventListener('mouseup', onUp);
		};
	});

	// Raw: a deep $state would proxy the node and break `=== picked` against LINKS
	let picked = $state.raw<MapNode | null>(null);
	function pick(p: Placed) {
		if (dragged) return;
		picked = p.x;
		toggle(p.x);
	}
	// --- Search: any shape by its label, note or who; picking a result opens its branch and centres it ----
	let query = $state('');
	let searchOpen = $state(false);
	let hit = $state(0);
	const results = $derived.by(() => {
		if (!query.trim()) return [];
		// Everyday words work too: each word is matched as written, by its stem, or through its topic (./search.ts)
		return all
			.filter((x) => x !== root)
			.map((x) => {
				const score = matchScore(query, x.label, `${x.note ?? ''} ${x.who ?? ''}`);
				return score === null ? null : { x, score };
			})
			.filter((r): r is { x: MapNode; score: number } => !!r)
			.sort((a, b) => a.score - b.score || a.x.label.localeCompare(b.x.label))
			.slice(0, 12)
			.map((r) => r.x);
	});
	function choose(x: MapNode) {
		reveal(x);
		searchOpen = false;
		query = '';
	}
	function onSearchKey(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') (e.preventDefault(), (hit = Math.min(hit + 1, results.length - 1)));
		else if (e.key === 'ArrowUp') (e.preventDefault(), (hit = Math.max(hit - 1, 0)));
		else if (e.key === 'Enter' && results[hit]) (e.preventDefault(), choose(results[hit]));
		else if (e.key === 'Escape') ((searchOpen = false), (e.currentTarget as HTMLInputElement).blur());
	}

	const LEGEND: MapKind[] = ['panel', 'page', 'part', 'action', 'system', 'decision', 'outcome'];
	const BTN = 'inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100';
</script>

<svelte:head>
	<title>{tabTitle} — HRIS Enterprise</title>
</svelte:head>


<div class="fixed inset-0 flex flex-col bg-[#f7f8fb] text-slate-800">
	<!-- Top bar -->
	<header class="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-5 py-3">
		<a href={back.href} class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"><ArrowLeft class="h-4 w-4" />{back.label}</a>
		<span class="h-5 w-px bg-slate-200"></span>
		<div>
			<h1 class="text-sm font-bold">{title} · mind map</h1>
			<p class="text-[11px] text-slate-500">Drag the board to move · scroll to zoom · click a shape to open it</p>
		</div>
		<!-- Search: type, then pick a result (or use the arrow keys and Enter) to jump to that shape -->
		<div class="relative ml-4 w-full max-w-sm">
			<Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
			<input
				type="search"
				bind:value={query}
				oninput={() => ((searchOpen = true), (hit = 0))}
				onfocus={() => (searchOpen = true)}
				onblur={() => setTimeout(() => (searchOpen = false), 150)}
				onkeydown={onSearchKey}
				placeholder="Search in your words: money, laptop, quit, boss…"
				aria-label="Search the map"
				aria-expanded={searchOpen && !!query.trim()}
				aria-controls="map-search-results"
				role="combobox"
				aria-autocomplete="list"
				class="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-800 outline-none focus:border-blue-500 focus:bg-white focus:ring-3 focus:ring-blue-500/15"
			/>
			{#if searchOpen && query.trim()}
				<ul id="map-search-results" role="listbox" class="absolute left-0 right-0 top-full z-30 mt-1 max-h-96 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
					{#each results as x, i (x.id)}
						<li role="option" aria-selected={i === hit}>
							<button
								type="button"
								class="flex w-full items-center gap-2.5 px-3 py-2 text-left {i === hit ? 'bg-blue-50' : 'hover:bg-slate-50'}"
								onmousedown={(e) => e.preventDefault()}
								onmouseenter={() => (hit = i)}
								onclick={() => choose(x)}
							>
								<span class="h-2.5 w-2.5 shrink-0 rounded-sm border" style="background: {FILL[x.kind]}; border-color: {COLOR[x.kind]}" title={KIND_LABEL[x.kind]}></span>
								<span class="min-w-0 flex-1">
									<span class="block truncate text-xs font-semibold text-slate-800">{x.label}</span>
									<span class="block truncate text-[11px] text-slate-500">{trail(x)}</span>
								</span>
								<span class="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-slate-400">{KIND_LABEL[x.kind]}</span>
							</button>
						</li>
					{:else}
						<li class="px-3 py-2.5 text-xs text-slate-500">No shape matches “{query.trim()}”</li>
					{/each}
				</ul>
			{/if}
		</div>
		<div class="ml-auto flex flex-wrap items-center gap-1" data-guide="map-tools">
			{@render actions?.()}
			<button type="button" class={BTN} onclick={() => ((closed = new Set()), requestAnimationFrame(fit))}><ChevronsUpDown class="h-4 w-4" />Expand all</button>
			<button type="button" class={BTN} onclick={() => ((closed = deeperThan(1)), requestAnimationFrame(fit))}><ChevronsDownUp class="h-4 w-4" />Collapse all</button>
			<button type="button" class="{BTN} {showLinks ? 'bg-rose-50 text-rose-700' : ''}" aria-pressed={showLinks} onclick={() => (showLinks = !showLinks)}><Shuffle class="h-4 w-4" />Hand-overs</button>
			<span class="mx-1 h-5 w-px bg-slate-200"></span>
			<button type="button" class={BTN} aria-label="Zoom out" onclick={() => zoomAt(1 / 1.25)}><Minus class="h-4 w-4" /></button>
			<span class="w-12 text-center text-xs tabular-nums text-slate-500">{Math.round(view.k * 100)}%</span>
			<button type="button" class={BTN} aria-label="Zoom in" onclick={() => zoomAt(1.25)}><Plus class="h-4 w-4" /></button>
			<button type="button" class={BTN} onclick={fit}><Maximize2 class="h-4 w-4" />Fit</button>
		</div>
	</header>

	<!-- Board -->
	<div bind:this={board} class="relative min-h-0 flex-1 cursor-grab select-none overflow-hidden active:cursor-grabbing">
		<svg class="absolute inset-0 h-full w-full">
			<defs>
				<pattern id="map-dots" width={26 * view.k} height={26 * view.k} patternUnits="userSpaceOnUse" x={view.x} y={view.y}>
					<circle cx="1.2" cy="1.2" r="1.2" fill="#d6dae3" />
				</pattern>
				{#each Object.entries(COLOR) as [k, c] (k)}
					<marker id="arrow-{k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill={c} /></marker>
				{/each}
				<filter id="map-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
				<marker id="arrow-link" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill={LINK} /></marker>
			</defs>
			<rect width="100%" height="100%" fill="url(#map-dots)" />
			<g transform="translate({view.x} {view.y}) scale({view.k})">
				{#each placed as p (p.x.id)}
					{#if p.parent}<path d={edge(p)} fill="none" stroke={COLOR[p.x.kind]} stroke-opacity="0.55" stroke-width="2" marker-end="url(#arrow-{p.x.kind})" />{/if}
				{/each}
				{#each placed as p (p.x.id)}
					{@const k = p.x.kind}
					{@const txt = lines(p.x.label, k)}
					{@const solid = k === 'root' || k === 'panel'}
					<g
						transform="translate({p.cx} {p.cy})"
						class="cursor-pointer outline-none"
						role="button"
						tabindex="0"
						data-guide={k === 'root' || k === 'panel' ? `map-${k === 'root' ? 'root' : p.x.label.toLowerCase()}` : undefined}
						aria-label="{KIND_LABEL[k]}: {p.x.label}"
						aria-expanded={hasKids(p.x) ? !closed.has(p.x.id) : undefined}
						onclick={() => pick(p)}
						onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), (dragged = false), pick(p))}
					>
						{#if toOpen.has(p.x.id)}
							<rect x={-p.w / 2 - 4} y={-p.h / 2 + 2} width={p.w + 8} height={p.h + 8} rx="14" fill="#0f172a" fill-opacity="0.18" filter="url(#map-glow)" style="pointer-events: none" />
						{/if}
						{#if k === 'root'}
							<circle r={p.w / 2} fill={FILL[k]} stroke="#1d4ed8" stroke-width="4" />
						{:else if outline(p)}
							<path d={outline(p)} fill={FILL[k]} stroke={COLOR[k]} stroke-width="2" stroke-linejoin="round" />
						{:else}
							<rect x={-p.w / 2} y={-p.h / 2} width={p.w} height={p.h} rx={k === 'system' ? p.h / 2 : k === 'page' ? 14 : 6} fill={FILL[k]} stroke={COLOR[k]} stroke-width={k === 'page' ? 2.5 : 1.5} stroke-dasharray={k === 'outcome' ? '6 4' : undefined} />
						{/if}
						{#if picked?.id === p.x.id}<rect x={-p.w / 2 - 6} y={-p.h / 2 - 6} width={p.w + 12} height={p.h + 12} rx="12" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="4 3" />{/if}
						<text text-anchor="middle" font-size={k === 'root' ? 18 : k === 'panel' || k === 'page' ? 14 : 12} font-weight={k === 'root' ? 800 : k === 'panel' || k === 'page' ? 700 : 600} fill={solid ? '#ffffff' : '#0f172a'} style="pointer-events: none">
							{#each txt as line, i (i)}<tspan x="0" y={(i - (txt.length - 1) / 2) * 16 + 5}>{line}</tspan>{/each}
						</text>
						{#if linkCount(p.x)}
							<g transform="translate({-p.w / 2 + 6} {-p.h / 2})">
								<circle r="10" fill={LINK} stroke="#ffffff" stroke-width="2" />
								<text text-anchor="middle" y="4" font-size="11" font-weight="800" fill="#ffffff" style="pointer-events: none">⇄</text>
							</g>
						{/if}
						{#if hasKids(p.x)}
							<g transform="translate({p.w / 2} 0)">
								<circle r="11" fill="#ffffff" stroke={COLOR[k]} stroke-width="1.5" />
								<text text-anchor="middle" y="5" font-size="15" font-weight="700" fill={COLOR[k]} style="pointer-events: none">{closed.has(p.x.id) ? '+' : '−'}</text>
							</g>
						{/if}
					</g>
				{/each}
				{#if picked && at.has(picked.id)}
					{#each [...toOpen] as id (id)}
						{@const c = curve(at.get(picked.id)!, at.get(id)!)}
						<g style="pointer-events: none">
							<path d={c.d} fill="none" stroke="#0f172a" stroke-opacity="0.12" stroke-width="8" stroke-linecap="round" />
							<path d={c.d} fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="2 5" marker-end="url(#arrow-part)" />
						</g>
					{/each}
				{/if}
				{#each drawn as l, i (i)}
					{@const c = curve(at.get(l.from.id)!, at.get(l.to.id)!)}
					{@const faint = picked && picked !== l.from && picked !== l.to}
					<g opacity={faint ? 0.15 : 1} style="pointer-events: none">
						<path d={c.d} fill="none" stroke={LINK} stroke-width="2.5" stroke-dasharray="8 6" marker-end="url(#arrow-link)" />
						<rect x={c.mx - l.label.length * 3.4 - 8} y={c.my - 11} width={l.label.length * 6.8 + 16} height="22" rx="11" fill="#fff1f2" stroke={LINK} stroke-width="1" />
						<text x={c.mx} y={c.my + 4} text-anchor="middle" font-size="11" font-weight="700" fill={LINK}>{l.label}</text>
					</g>
				{/each}
			</g>
		</svg>

		<!-- Legend -->
		<div data-guide="map-legend" class="absolute bottom-4 left-4 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-md">
			<p class="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Shapes</p>
			<ul class="grid grid-cols-2 gap-x-5 gap-y-1.5 text-xs text-slate-600">
				{#each LEGEND as k (k)}
					<li class="flex items-center gap-2">
						<svg viewBox="-14 -9 28 18" class="h-4 w-7">
							{#if k === 'panel'}<path d="M-8,-8 L8,-8 L13,0 L8,8 L-8,8 L-13,0 Z" fill={FILL[k]} stroke={COLOR[k]} />
							{:else if k === 'action'}<path d="M-8,-7 L13,-7 L8,7 L-13,7 Z" fill={FILL[k]} stroke={COLOR[k]} stroke-width="1.5" />
							{:else if k === 'decision'}<path d="M0,-8 L13,0 L0,8 L-13,0 Z" fill={FILL[k]} stroke={COLOR[k]} stroke-width="1.5" />
							{:else}<rect x="-12" y="-7" width="24" height="14" rx={k === 'system' ? 7 : k === 'page' ? 4 : 2} fill={FILL[k]} stroke={COLOR[k]} stroke-width="1.5" stroke-dasharray={k === 'outcome' ? '3 2' : undefined} />{/if}
						</svg>
						{KIND_LABEL[k]}
					</li>
				{/each}
				<li class="flex items-center gap-2"><svg viewBox="0 0 28 10" class="h-3 w-7"><path d="M1,5 L22,5" stroke="#64748b" stroke-width="2" /><path d="M20,1 L27,5 L20,9 Z" fill="#64748b" /></svg>Next step</li>
				<li class="flex items-center gap-2"><svg viewBox="0 0 28 10" class="h-3 w-7"><path d="M1,5 L22,5" stroke={LINK} stroke-width="2" stroke-dasharray="4 3" /><path d="M20,1 L27,5 L20,9 Z" fill={LINK} /></svg>Hand-over</li>
			</ul>
		</div>

		<!-- The picked shape -->
		{#if picked}
			<div class="absolute right-4 top-4 w-80 rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
				<div class="flex items-start justify-between gap-2">
					<span class="rounded-full px-2 py-0.5 text-[11px] font-bold" style="background: {FILL[picked.kind]}; color: {COLOR[picked.kind]}">{KIND_LABEL[picked.kind]}</span>
					<button type="button" class="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close" onclick={() => (picked = null)}><X class="h-4 w-4" /></button>
				</div>
				<p class="mt-2 text-sm font-bold">{picked.label}</p>
				{#if picked.who}<p class="mt-1 text-xs text-slate-600"><span class="font-semibold">Who:</span> {picked.who}</p>{/if}
				{#if picked.note}<p class="mt-1 text-xs text-slate-600">{picked.note}</p>{/if}
				{#if picked.children?.length}<p class="mt-2 text-[11px] text-slate-400">{picked.children.length} step{picked.children.length === 1 ? '' : 's'} under it · {closed.has(picked.id) ? 'closed' : 'open'}</p>{/if}
				{#if toOpen.size}<p class="mt-3 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600">A shaded shape hides a hand-over of this one: open it, or use Show below.</p>{/if}
				{#each [['Leads to', LINKS.filter((l) => l.from === picked)], ['Comes from', LINKS.filter((l) => l.to === picked)]] as const as [heading, list] (heading)}
					{#if list.length}
						<p class="mt-3 text-[11px] font-semibold uppercase tracking-wider text-rose-600">{heading}</p>
						<ul class="mt-1 divide-y divide-slate-100 rounded-lg border border-slate-200">
							{#each list as l, i (i)}
								{@const other = heading === 'Leads to' ? l.to : l.from}
								<li class="flex items-center gap-2 px-2.5 py-1.5">
									<div class="min-w-0 flex-1">
										<p class="truncate text-xs font-semibold">{other.label}</p>
										<p class="truncate text-[11px] text-slate-500">{trail(other)} · {l.label}</p>
									</div>
									<button type="button" class="inline-flex shrink-0 items-center gap-1 rounded px-2 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50" onclick={() => reveal(other)}>Show <ArrowRight class="h-3 w-3" /></button>
								</li>
							{/each}
						</ul>
					{/if}
				{/each}
				{#if picked.href && picked.role}
					{@const x = picked}
					<a href={x.demo ? demoHref(x.demo) : x.href} target="_blank" rel="noopener" onclick={() => actAs(x)} class="mt-3 flex h-9 items-center justify-center gap-1.5 rounded-lg bg-blue-600 text-xs font-bold text-white hover:bg-blue-700">
						<ExternalLink class="h-3.5 w-3.5" /> Open this screen
					</a>
					<p class="mt-1.5 text-[11px] text-slate-400">As {roleLabel(x.role!)}{x.demo ? ' · with demo data for this state' : ''}</p>
				{/if}
			</div>
		{/if}
	</div>
</div>
