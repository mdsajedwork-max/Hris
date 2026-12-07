<!-- How to watch recordings (ld-recordings-help): a separate guide, not a player. Watch opens a recording's own link in a new tab;
	 this page explains where recordings are, who sees them, and how Zoom, Teams and YouTube links open. Not in the menu. -->
<script lang="ts">
	import { ArrowLeft } from '@lucide/svelte';
	import DeskShell from '$lib/components/exit-cases/DeskShell.svelte';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import AttentionItem from '$lib/components/self-exit/shared/AttentionItem.svelte';
	import { ICON } from '$lib/components/learning-development/learn/panelIcon';

	const COURSES = '/learning-development/learn/courses';
	const H = 'text-lg font-bold text-text-primary';
	const SUB = 'mt-0.5 text-xs text-text-muted';

	const STEPS = [
		'Open Courses & Trainings from the Learn menu.',
		'Choose the Trainings tab, then Past.',
		'Open the training (its name or "View sessions and recordings").',
		'Each session that has a recording shows a Watch button. Press it.'
	];
	const KINDS = [
		{ name: 'Zoom', how: 'Opens in your browser, or asks to open the Zoom app.', note: 'Some recordings ask for a passcode or your work sign-in. Use the same account you join meetings with.' },
		{ name: 'Microsoft Teams', how: 'Opens in Teams on the web, or in the Teams app if you have it.', note: 'Sign in with your company account. Recordings shared to the meeting group only work for people who were invited to it.' },
		{ name: 'YouTube', how: 'Plays straight away in a new tab.', note: 'Company videos are unlisted: only people with the link can find them. Please do not share it outside the company.' }
	];
	const CHECKS = [
		'Make sure you are signed in to your work account in the browser.',
		'Allow pop-ups for this site if nothing opens when you press Watch.',
		'Try another browser, or open the link on a computer instead of a phone.',
		'Check your network: recordings are large and need a steady connection.'
	];
</script>

<DeskShell
	title="How to watch recordings"
	eyebrow="Learning &amp; Development · Learn"
	sub="Where recordings are, who can see them, and what to do if one will not open."
	panelTitle="Quick answers"
	panelSub="The short version."
	panelFooter="Ask your trainer or L&D if a recording you need is missing."
	base={COURSES}
>
	{#snippet panel()}
		<AttentionItem icon={ICON.session} title="Where are they?" text="Courses & Trainings › Trainings › Past › open the training. The dashboard's Past trainings list them too." actionLabel="Go there" href="{COURSES}?tab=trainings" />
		<AttentionItem icon={ICON.request} title="Who can watch?" text="Everyone enrolled in the training. Others only when L&D invites them to a recording." />
		<AttentionItem icon={ICON.content} title="Where does it play?" text="Watch opens the recording's own link in a new tab: Zoom, Teams or YouTube." />
	{/snippet}

	{#snippet grid()}
		<div class="space-y-10">
			<a href={COURSES} class="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary"><ArrowLeft class="h-3.5 w-3.5" />Courses &amp; Trainings</a>

			<section aria-labelledby="find">
				<h2 id="find" class={H}>Find a recording</h2>
				<p class={SUB}>Four steps from the Learn menu.</p>
				<ol class="mt-4 grid gap-px overflow-hidden rounded-xl border border-border-default bg-border-default sm:grid-cols-2 xl:grid-cols-4">
					{#each STEPS as s, i (s)}
						<li class="bg-surface p-5">
							<span class="text-3xl font-extrabold leading-none text-text-muted/40">{String(i + 1).padStart(2, '0')}</span>
							<p class="mt-3 text-sm text-text-primary">{s}</p>
						</li>
					{/each}
				</ol>
			</section>

			<section aria-labelledby="kinds">
				<h2 id="kinds" class={H}>Zoom, Teams and YouTube</h2>
				<p class={SUB}>What happens when you press Watch, by where the recording is kept.</p>
				<CellGrid class="mt-4" cols="md:grid-cols-3">
					{#each KINDS as k (k.name)}
						<div class="bg-surface p-5">
							<p class="text-sm font-bold text-text-primary">{k.name}</p>
							<p class="mt-2 text-sm text-text-secondary">{k.how}</p>
							<p class="mt-2 text-xs text-text-muted">{k.note}</p>
						</div>
					{/each}
				</CellGrid>
			</section>

			<section aria-labelledby="fix">
				<h2 id="fix" class={H}>If it does not open</h2>
				<ul class="mt-4 space-y-2">
					{#each CHECKS as c (c)}
						<li class="flex gap-3 text-sm text-text-secondary"><span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"></span>{c}</li>
					{/each}
				</ul>
			</section>

			<div class="grid gap-10 md:grid-cols-2">
				<section aria-labelledby="when">
					<h2 id="when" class={H}>When recordings appear</h2>
					<p class="mt-2 text-sm text-text-secondary">
						After a session ends, the trainer or L&D adds its recording, usually within a day or two. Not every session is recorded; a session without a Watch button has no recording yet.
					</p>
				</section>
				<section aria-labelledby="missing">
					<h2 id="missing" class={H}>Missing one?</h2>
					<p class="mt-2 text-sm text-text-secondary">
						Ask your trainer or L&D. If you were not enrolled in the training, L&D can invite you to watch a recording.
					</p>
				</section>
			</div>
		</div>
	{/snippet}
</DeskShell>
