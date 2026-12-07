<!-- The invitation as the employee sees it: the batch's email snapshot rendered for one recipient -->
<script lang="ts">
	import { formatDateTime } from '$lib/data/offboardingDates';
	import type { Employee } from '$lib/data/learning-development/employees';
	import { renderEmail } from '$lib/data/learning-development/invitations';
	import type { InvitationBatch, Training } from '$lib/data/learning-development/training/types';

	let { b, t, e }: { b: InvitationBatch; t: Training; e?: Employee } = $props();

	const subject = $derived(renderEmail(b.email.subject, t, e));
	const body = $derived(renderEmail(b.email.body, t, e));
</script>

<div class="overflow-hidden rounded-xl border border-border-default bg-surface shadow-[0_1px_3px_rgba(15,23,42,0.06)]">
	<dl class="space-y-1 border-b border-border-default bg-surface-alt px-5 py-3 text-xs">
		<div class="flex gap-2"><dt class="w-14 text-text-muted">From</dt><dd class="text-text-primary">Learning & Development</dd></div>
		<div class="flex gap-2"><dt class="w-14 text-text-muted">To</dt><dd class="text-text-primary">{e ? `${e.name} (${e.id})` : '—'}</dd></div>
		<div class="flex gap-2"><dt class="w-14 text-text-muted">Sent</dt><dd class="text-text-primary">{formatDateTime(b.sentAt)}</dd></div>
		<div class="flex gap-2"><dt class="w-14 text-text-muted">Subject</dt><dd class="font-semibold text-text-primary">{subject}</dd></div>
	</dl>
	<p class="whitespace-pre-line px-5 py-4 text-sm leading-relaxed text-text-primary">{body}</p>
</div>
