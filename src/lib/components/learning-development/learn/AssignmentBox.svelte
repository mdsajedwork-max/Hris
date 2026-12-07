<!-- An assignment in the player (ld-lesson-types-followups): the brief, the answer form, and the latest submission's state.
	 Files go to the browser's media store; a not-yet-graded answer can be replaced; a returned one is resubmitted. -->
<script lang="ts">
	import { Paperclip, Upload } from '@lucide/svelte';
	import { Textarea } from '$lib/components/ui';
	import GlowCta from '$lib/components/self-exit/shared/GlowCta.svelte';
	import { formatDate } from '$lib/data/offboardingDates';
	import { putFile, getUrl } from '$lib/data/learning-development/media';
	import { assignmentStore, SUBMISSION_LABEL, type SubmittedFile } from '$lib/data/learning-development/assignments/store.svelte';
	import type { Brief } from '$lib/data/learning-development/training/types';

	let { trainingId, personId, checkKey, brief, mustPass }: { trainingId: string; personId: string; checkKey: string; brief: Brief; mustPass: boolean } = $props();

	const MAX = 25 * 1024 * 1024;
	const sub = $derived(assignmentStore.latest(trainingId, checkKey, personId));
	let editing = $state(false);
	const showForm = $derived(!sub || editing || sub.status === 'returned');
	let text = $state('');
	let picked = $state<File[]>([]);
	let error = $state('');
	let busy = $state(false);

	$effect(() => {
		if (sub && sub.status !== 'submitted' && !sub.seen) assignmentStore.markSeen(sub.id);
	});

	function pick(e: Event) {
		const files = [...((e.currentTarget as HTMLInputElement).files ?? [])];
		const big = files.find((f) => f.size > MAX);
		error = big ? `${big.name} is over 25 MB` : '';
		if (!big) picked = files;
	}
	async function send() {
		error = '';
		if ((brief.answer === 'text' && !text.trim()) || (brief.answer === 'file' && !picked.length) || (brief.answer === 'both' && !text.trim() && !picked.length)) return (error = brief.answer === 'file' ? 'Add a file' : brief.answer === 'text' ? 'Write your answer' : 'Write an answer or add a file');
		busy = true;
		try {
			const files: SubmittedFile[] = [];
			for (const f of picked) files.push({ fileId: await putFile(f), name: f.name, size: f.size, type: f.type });
			assignmentStore.submit(trainingId, checkKey, personId, text, files);
			text = '';
			picked = [];
			editing = false;
		} catch {
			error = 'Not enough browser storage for these files';
		}
		busy = false;
	}
	async function openFile(id: string) {
		window.open(await getUrl(id), '_blank');
	}
	const TONE = { submitted: 'bg-status-late-bg text-status-late-text', passed: 'bg-status-present-bg text-status-present-text', failed: 'bg-status-absent-bg text-status-absent-text', returned: 'bg-status-absent-bg text-status-absent-text' } as const;
</script>

<div class="space-y-5" data-guide="assignment-box">
	<div class="rounded-lg bg-inset px-4 py-3">
		<p class="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Assignment · {brief.marks} marks · pass {brief.passMarks}{mustPass ? ' · must pass' : ''}</p>
		<p class="mt-1 whitespace-pre-line text-sm text-text-primary">{brief.instructions}</p>
	</div>

	{#if sub}
		<div class="rounded-lg border border-border-default p-4">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<span class="rounded-full px-2.5 py-0.5 text-xs font-semibold {TONE[sub.status]}">{SUBMISSION_LABEL[sub.status]}{sub.marks !== undefined && sub.status !== 'returned' ? ` · ${sub.marks}/${brief.marks}` : ''}</span>
				<span class="text-xs text-text-muted">Submitted {formatDate(sub.at)}{sub.gradedAt ? ` · graded ${formatDate(sub.gradedAt)}` : ''}</span>
			</div>
			{#if sub.feedback}<p class="mt-3 whitespace-pre-line text-sm text-text-secondary"><span class="font-semibold text-text-primary">Feedback:</span> {sub.feedback}</p>{/if}
			{#if sub.text}<p class="mt-3 whitespace-pre-line text-sm text-text-secondary">{sub.text}</p>{/if}
			{#each sub.files as f (f.fileId)}
				<button type="button" class="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline" onclick={() => openFile(f.fileId)}><Paperclip class="h-3.5 w-3.5" />{f.name}</button>
			{/each}
			{#if sub.status === 'submitted' && !editing}
				<button type="button" class="mt-3 block text-xs font-semibold text-text-secondary hover:text-primary" onclick={() => (editing = true)}>Replace my answer</button>
			{/if}
		</div>
	{/if}

	{#if showForm}
		<div class="space-y-3">
			{#if brief.answer !== 'file'}
				<Textarea label="Your answer" rows={5} bind:value={text} />
			{/if}
			{#if brief.answer !== 'text'}
				<label class="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border-default px-4 py-3 text-sm text-text-secondary hover:bg-inset">
					<Upload class="h-4 w-4" />
					<span class="min-w-0 flex-1 truncate">{picked.length ? picked.map((f) => f.name).join(', ') : 'Add files (up to 25 MB each)'}</span>
					<input type="file" multiple class="sr-only" onchange={pick} />
				</label>
			{/if}
			{#if error}<p class="text-xs font-semibold text-status-absent-text" role="alert">{error}</p>{/if}
			<GlowCta size="sm" disabled={busy} onclick={send}>{sub?.status === 'returned' ? 'Resubmit' : sub ? 'Replace answer' : 'Submit'}</GlowCta>
		</div>
	{/if}
</div>
