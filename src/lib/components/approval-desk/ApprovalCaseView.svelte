<!-- One file for a lane: who it is, the published Top Sheet, where it is in the chain, and the lane's decision -->
<script lang="ts">
	import type { Role } from '$lib/data/exit-cases/roles';
	import { planSla } from '$lib/data/self-exit/sla';
	import type { ExitRequest } from '$lib/data/self-exit/types';
	import CaseHeader from '$lib/components/exit-cases/CaseHeader.svelte';
	import ApprovalChain from '$lib/components/self-exit/settlement/ApprovalChain.svelte';
	import SettlementStatement from '$lib/components/self-exit/settlement/SettlementStatement.svelte';
	import Timeline from '$lib/components/self-exit/tracker/Timeline.svelte';
	import DecisionBox from './DecisionBox.svelte';

	let { c, role, back }: { c: ExitRequest; role: Role; back: string } = $props();
	const plan = $derived(planSla(c));
</script>

<div class="space-y-8">

	<CaseHeader {c} eyebrow="Approval Desk" {back} backLabel="All files" />

	<DecisionBox {c} {role} />
	<SettlementStatement {c} />
	<ApprovalChain req={c} {plan} />

	<Timeline events={c.events} />
</div>
