<!-- Dot-matrix corner used across the self-exit pages. Place inside a `relative overflow-hidden` parent. -->
<script lang="ts">
	type Tone = 'amber' | 'blue' | 'green';

	let { tone = 'amber', class: className = '' }: { tone?: Tone; class?: string } = $props();

	const COLOR: Record<Tone, string> = { amber: 'var(--status-late)', blue: 'var(--primary)', green: 'var(--status-present)' };
</script>

<div class="dot-field pointer-events-none absolute inset-0 {className}" style="--dot: {COLOR[tone]}" aria-hidden="true"></div>

<style>
	.dot-field {
		background-image:
			radial-gradient(circle closest-side, color-mix(in srgb, var(--dot) 40%, transparent) 2.4px, transparent 3px),
			radial-gradient(circle closest-side, color-mix(in srgb, var(--dot) 24%, transparent) 1.5px, transparent 2px);
		background-size: 16px 16px, 16px 16px;
		background-position: 0 0, 8px 8px;
		-webkit-mask-image: radial-gradient(ellipse 65% 95% at 100% 100%, #000 0%, rgba(0, 0, 0, 0.8) 18%, rgba(0, 0, 0, 0.5) 38%, rgba(0, 0, 0, 0.25) 58%, rgba(0, 0, 0, 0.08) 80%, transparent 100%);
		mask-image: radial-gradient(ellipse 65% 95% at 100% 100%, #000 0%, rgba(0, 0, 0, 0.8) 18%, rgba(0, 0, 0, 0.5) 38%, rgba(0, 0, 0, 0.25) 58%, rgba(0, 0, 0, 0.08) 80%, transparent 100%);
	}
</style>
