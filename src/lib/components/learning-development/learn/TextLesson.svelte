<!-- A text lesson laid out for reading (ld-lesson-types-followups). The trainer writes plain text with light markup:
	 "## " a heading, "- " a bullet, "1. " a numbered step, "> " a tip; a blank line starts a new paragraph. -->
<script lang="ts">
	import { BookOpen, Lightbulb } from '@lucide/svelte';

	let { body, title = '' }: { body: string; title?: string } = $props();
	// About 200 words a minute
	const minutes = $derived(Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200)));

	type Block = { kind: 'h' | 'p' | 'tip'; text: string } | { kind: 'ul' | 'ol'; items: string[] };
	const blocks = $derived.by(() => {
		const out: Block[] = [];
		for (const raw of body.replace(/\r/g, '').split('\n')) {
			const line = raw.trim();
			const last = out.at(-1);
			if (!line) {
				out.push({ kind: 'p', text: '' });
				continue;
			}
			const ul = line.match(/^[-*•]\s+(.*)/);
			const ol = line.match(/^\d+[.)]\s+(.*)/);
			if (line.startsWith('## ')) out.push({ kind: 'h', text: line.slice(3) });
			else if (line.startsWith('> ')) out.push({ kind: 'tip', text: line.slice(2) });
			else if (ul || ol) {
				const kind = ul ? 'ul' : 'ol';
				const text = (ul ?? ol)![1];
				if (last?.kind === kind) last.items.push(text);
				else out.push({ kind, items: [text] });
			} else if (last?.kind === 'p' && last.text) last.text += ` ${line}`;
			else out.push({ kind: 'p', text: line });
		}
		return out.filter((b) => b.kind !== 'p' || b.text);
	});
</script>

<!-- Title section, set apart from the body by a hairline -->
{#if title}
	<header class="border-b border-border-default px-6 py-6">
		<div class="mx-auto flex max-w-2xl items-start gap-3">
			<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary"><BookOpen class="h-5 w-5" /></span>
			<div class="min-w-0">
				<h2 class="text-xl font-bold leading-tight text-text-primary">{title}</h2>
				<p class="mt-1 text-xs text-text-muted">Reading · about {minutes} min</p>
			</div>
		</div>
	</header>
{/if}
<article class="mx-auto max-w-2xl space-y-4 px-6 py-8 text-[15px] leading-7 text-text-secondary">
	{#each blocks as b, i (i)}
		{#if b.kind === 'h'}
			<h3 class="pt-2 text-base font-bold text-text-primary">{b.text}</h3>
		{:else if b.kind === 'tip'}
			<p class="flex gap-3 rounded-lg border-l-4 border-primary bg-primary-soft px-4 py-3 text-sm text-text-primary"><Lightbulb class="mt-1 h-4 w-4 shrink-0 text-primary" />{b.text}</p>
		{:else if b.kind === 'ul'}
			<ul class="list-disc space-y-1.5 pl-5 marker:text-primary">{#each b.items as t, j (j)}<li>{t}</li>{/each}</ul>
		{:else if b.kind === 'ol'}
			<ol class="space-y-2">
				{#each b.items as t, j (j)}
					<li class="flex gap-3"><span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">{j + 1}</span><span>{t}</span></li>
				{/each}
			</ol>
		{:else if b.kind === 'p'}
			<p>{b.text}</p>
		{/if}
	{:else}
		<p class="text-text-muted">No text yet.</p>
	{/each}
</article>
