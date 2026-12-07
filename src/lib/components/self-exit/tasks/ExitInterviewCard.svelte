<!-- Exit interview track: the employee answers HR's questionnaire (below, #exit-interview), HR reads it and records it done -->
<script lang="ts">
	import { exitRequest as x } from '$lib/data/self-exit/request.svelte';
	import { formatDate } from '$lib/data/offboardingDates';
	import TrackCell from './TrackCell.svelte';

	let { onopen }: { onopen?: () => void } = $props();
	const ei = $derived(x.current!.exitInterview);
	const MODE = { 'face-to-face': 'Face to face', online: 'Online', phone: 'By phone' } as const;
	const answered = $derived(!!ei.answeredAt);
</script>

<TrackCell
	title="Exit interview"
	mark={ei.status === 'done' ? 'confirmed' : answered ? 'estimate' : 'pending'}
	status={ei.status === 'done' ? 'Completed' : answered ? 'Answers sent' : 'Your answers needed'}
	href="#exit-interview"
	linkLabel={ei.status === 'done' ? undefined : answered ? 'See your answers' : 'Answer the questions'}
	{onopen}
>
	{#if ei.status === 'scheduled' && ei.date}<p>Meeting {formatDate(ei.date)}{ei.mode ? ` · ${MODE[ei.mode]}` : ''}</p>{/if}
	{#if ei.status !== 'done'}<p>HR reviews it. Settlement waits for it.</p>{/if}
</TrackCell>
