<!-- Offboarding mind map: the shared canvas (see $lib/mindmap/MindMap.svelte; no app frame, see the root layout) with the
	 offboarding tree from $lib/data/offboarding-map/mindmap.ts. -->
<script lang="ts">
	import MindMap from '$lib/mindmap/MindMap.svelte';
	import type { MapNode } from '$lib/mindmap/build';
	import { OFFBOARDING } from '$lib/data/offboarding-map/mindmap';
	import { demoHref } from '$lib/data/offboarding-map/demo';
	import { roleContext } from '$lib/data/exit-cases/role.svelte';
	import { ROLE_LABEL, type Role } from '$lib/data/exit-cases/roles';

	/** Act as the shape's role before its screen opens (a demo state switches by itself too) */
	function actAs(x: MapNode) {
		roleContext.load();
		const role = x.role as Role | undefined;
		if (role && roleContext.role !== role) roleContext.use(role);
	}
</script>

<MindMap
	map={OFFBOARDING}
	title="Offboarding"
	tabTitle="Offboarding mind map"
	back={{ href: '/offboarding-management/self-exit-process', label: 'Back to Offboarding' }}
	{actAs}
	{demoHref}
	roleLabel={(r) => ROLE_LABEL[r as Role]}
/>
