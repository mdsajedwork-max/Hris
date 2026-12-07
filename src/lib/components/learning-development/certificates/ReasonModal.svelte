<!-- Asks for the reason behind a reject or revoke; nothing is saved without one -->
<script lang="ts">
	import { Button, Modal, Textarea } from '$lib/components/ui';

	let { title, subtitle, action, onconfirm, onclose }: { title: string; subtitle: string; action: string; onconfirm: (reason: string) => void; onclose: () => void } = $props();

	let open = $state(true);
	let reason = $state('');
	let error = $state('');

	function confirm() {
		if (!reason.trim()) return (error = 'Give a reason');
		onconfirm(reason.trim());
		open = false;
		onclose();
	}
</script>

<Modal bind:open {title} {subtitle} maxWidth="md" reveal="dots" {onclose}>
	<Textarea label="Reason" required rows={3} bind:value={reason} {error} />
	{#snippet footer()}
		<div class="flex justify-end gap-2">
			<Button variant="outline" size="sm" onclick={() => ((open = false), onclose())}>Cancel</Button>
			<Button variant="danger" size="sm" onclick={confirm}>{action}</Button>
		</div>
	{/snippet}
</Modal>
