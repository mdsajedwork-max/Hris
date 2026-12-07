<script lang="ts">
	import { Check, PencilLine, X } from '@lucide/svelte';
	import { Badge, Button } from '$lib/components/ui';
	import { appraisalStore as store } from '$lib/stores/appraisal.svelte';
	import { inputClass, textareaClass } from '../styles';

	interface Props {
		onToast: (message: string) => void;
		/** Topics are locked: show requests without actions */
		readonly?: boolean;
	}

	let { onToast, readonly = false }: Props = $props();

	const all = $derived(
		Object.values(store.appraisals).flatMap((a) =>
			a.topicReview.requests.map((r) => ({ key: `${a.employeeId}:${r.topicId}`, empId: a.employeeId, request: r, topic: a.topics.find((t) => t.id === r.topicId)! }))
		)
	);
	const pending = $derived(all.filter((x) => x.request.status === 'pending'));
	const handled = $derived(all.filter((x) => x.request.status !== 'pending'));

	// One open form at a time: edit or reject
	let mode = $state<{ key: string; kind: 'edit' | 'reject' } | null>(null);
	let editTitle = $state('');
	let editDescription = $state('');
	let rejectNote = $state('');
	let rejectAttempted = $state(false);

	function openEdit(item: (typeof pending)[number]) {
		mode = { key: item.key, kind: 'edit' };
		editTitle = item.topic.title;
		editDescription = item.request.suggestion ?? item.topic.description;
	}

	function openReject(key: string) {
		mode = { key, kind: 'reject' };
		rejectNote = '';
		rejectAttempted = false;
	}

	function approve(item: (typeof pending)[number], edit = false) {
		store.approveTopicRequest(item.empId, item.request.topicId, edit ? { title: editTitle.trim(), description: editDescription.trim() } : undefined);
		mode = null;
		onToast(`Approved: ${store.employee(item.empId)?.name} · ${edit ? editTitle : item.topic.title}`);
	}

	function reject(item: (typeof pending)[number]) {
		rejectAttempted = true;
		if (!rejectNote.trim()) return;
		store.rejectTopicRequest(item.empId, item.request.topicId, rejectNote);
		mode = null;
		onToast(`Rejected: ${store.employee(item.empId)?.name} · ${item.topic.title}`);
	}

	const tone = { pending: 'Late', approved: 'Present', rejected: 'Absent' } as const;
</script>

<div class="space-y-5">
	{#if pending.length === 0}
		<p class="py-8 text-center text-sm text-text-muted">No pending topic change requests.</p>
	{:else}
		<ul class="grid gap-px overflow-hidden rounded-xl border border-border-default bg-border-default">
			{#each pending as item (item.key)}
				{@const emp = store.employee(item.empId)}
				{@const open = mode?.key === item.key ? mode.kind : null}
				<li class="bg-surface p-4 space-y-3">
					<div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
						<div class="min-w-0">
							<p class="text-xs text-text-muted">{emp?.name} · {emp?.designation}</p>
							<h3 class="text-sm font-semibold text-text-primary">{item.topic.title} <span class="text-[11px] font-semibold text-text-muted px-1.5 py-0.5 rounded bg-inset">{item.topic.weight}%</span></h3>
							<p class="text-xs text-text-muted mt-1">Current: {item.topic.description}</p>
						</div>
						{#if !open && !readonly}
							<div class="flex flex-wrap items-center gap-1.5 shrink-0">
								<Button size="sm" onclick={() => approve(item)}>
									{#snippet leadingIcon()}<Check class="w-3.5 h-3.5" />{/snippet}
									Approve
								</Button>
								<Button size="sm" variant="outline" onclick={() => openEdit(item)}>
									{#snippet leadingIcon()}<PencilLine class="w-3.5 h-3.5" />{/snippet}
									Edit & approve
								</Button>
								<Button size="sm" variant="outline" onclick={() => openReject(item.key)}>
									{#snippet leadingIcon()}<X class="w-3.5 h-3.5" />{/snippet}
									Reject
								</Button>
							</div>
						{/if}
					</div>

					<div class="text-xs text-text-secondary bg-surface-alt rounded-lg p-3 space-y-1">
						<p><span class="font-semibold text-text-primary">Reason:</span> {item.request.reason}</p>
						<p><span class="font-semibold text-text-primary">Suggested wording:</span> {item.request.suggestion ?? '—'}</p>
					</div>

					{#if open === 'edit'}
						<div class="grid gap-3 sm:border-l-2 sm:border-primary-soft-border sm:pl-3">
							<div>
								<label for="edit-title-{item.key}" class="block text-[13px] font-semibold text-text-primary mb-1.5">Title<span class="text-status-absent ml-0.5">*</span></label>
								<input id="edit-title-{item.key}" bind:value={editTitle} class={inputClass(!editTitle.trim())} />
							</div>
							<div>
								<label for="edit-desc-{item.key}" class="block text-[13px] font-semibold text-text-primary mb-1.5">Description<span class="text-status-absent ml-0.5">*</span></label>
								<textarea id="edit-desc-{item.key}" bind:value={editDescription} class={textareaClass(!editDescription.trim())}></textarea>
							</div>
							<div class="flex justify-end gap-2">
								<Button size="sm" variant="outline" onclick={() => (mode = null)}>Cancel</Button>
								<Button size="sm" disabled={!editTitle.trim() || !editDescription.trim()} onclick={() => approve(item, true)}>Save & approve</Button>
							</div>
						</div>
					{:else if open === 'reject'}
						{@const noteError = rejectAttempted && !rejectNote.trim()}
						<div class="grid gap-3 sm:border-l-2 sm:border-status-absent/40 sm:pl-3">
							<div>
								<label for="reject-note-{item.key}" class="block text-[13px] font-semibold text-text-primary mb-1.5">Note to employee<span class="text-status-absent ml-0.5">*</span></label>
								<textarea id="reject-note-{item.key}" bind:value={rejectNote} aria-invalid={noteError} placeholder="Why the topic stays as it is" class={textareaClass(noteError)}></textarea>
								{#if noteError}
									<p class="mt-1 text-xs text-status-absent font-medium">A note is required to reject a request.</p>
								{/if}
							</div>
							<div class="flex justify-end gap-2">
								<Button size="sm" variant="outline" onclick={() => (mode = null)}>Cancel</Button>
								<Button size="sm" variant="danger" onclick={() => reject(item)}>Reject request</Button>
							</div>
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}

	{#if handled.length > 0}
		<div>
			<p class="text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted mb-2">Handled</p>
			<ul class="divide-y divide-border-subtle border border-border-default rounded-xl">
				{#each handled as item (item.key)}
					<li class="flex items-center justify-between gap-3 px-4 py-3 text-sm">
						<span class="min-w-0 truncate">
							<span class="font-semibold text-text-primary">{store.employee(item.empId)?.name}</span>
							<span class="text-text-muted"> · {item.topic.title}</span>
							{#if item.request.note}<span class="text-xs text-text-muted"> · {item.request.note}</span>{/if}
						</span>
						<Badge status={tone[item.request.status]} label={item.request.status === 'approved' ? 'Approved' : 'Rejected'} dot class="shrink-0" />
					</li>
				{/each}
			</ul>
		</div>
	{/if}
</div>
