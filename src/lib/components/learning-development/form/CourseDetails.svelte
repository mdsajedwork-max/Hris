<!-- Course section: content, requirements, visibility and email (e-learning), or the outline (instructor-led) -->
<script lang="ts">
	import { Checkbox, Input, RadioGroup, Select, Textarea, Toggle } from '$lib/components/ui';
	import type { TrainingForm } from '$lib/data/learning-development/training/form.svelte';
	import { ORGS } from '$lib/data/learning-development/training/orgs';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';

	let { form }: { form: TrainingForm } = $props();
	const d = $derived(form.draft);
	const e = $derived(form.errors);

	const LANGUAGES = ['English', 'Bangla'].map((l) => ({ value: l, label: l }));
	const LEVELS = ['Beginner', 'Intermediate', 'Advanced'].map((l) => ({ value: l, label: l }));
	const FLAGS = [
		{ key: 'certificate', label: 'Certificate required', text: 'Issue a certificate on completion.' },
		{ key: 'feedback', label: 'Feedback mandatory', text: 'Learners rate the course before it counts as complete.' },
		{ key: 'preAssessment', label: 'Pre-assessment required', text: 'A test before the first lesson.' },
		{ key: 'finalAssessment', label: 'Final assessment required', text: 'A test that decides pass or fail.' }
	] as const;

	function toggleOrg(id: string, on: boolean) {
		const ids = d.visibility.orgIds;
		d.visibility.orgIds = on ? [...ids, id] : ids.filter((x) => x !== id);
	}

	function setMode(mode: string) {
		d.visibility.mode = mode as typeof d.visibility.mode;
		// Private keeps at most one organization
		if (mode === 'private') d.visibility.orgIds = d.visibility.orgIds.slice(0, 1);
	}
</script>

{#snippet issueMode()}
	<div data-guide="cert-issue"><RadioGroup
		label="Issuing certificates"
		options={[
			{ value: 'review', label: 'Issue after review', description: 'Completions wait in the Certificates queue for release.' },
			{ value: 'auto', label: 'Issue automatically', description: 'A certificate is issued the moment someone completes.' }
		]}
		bind:value={() => d.certificateIssue, (v) => (d.certificateIssue = v as 'auto' | 'review')}
	/></div>
{/snippet}

{#if d.kind === 'ilt'}
	<div class="space-y-6">
		<div class="grid gap-4 md:grid-cols-2">
			<RadioGroup label="Training type" options={[{ value: 'In-house', label: 'In-house' }, { value: 'Public', label: 'Public' }]} bind:value={d.trainingType} />
			<RadioGroup label="Certification" options={[{ value: 'yes', label: 'Certified' }, { value: 'no', label: 'Non-certified' }]} bind:value={() => (d.certified ? 'yes' : 'no'), (v) => (d.certified = v === 'yes')} />
		</div>
		{#if d.certified}{@render issueMode()}{/if}
		<RadioGroup label="Assessment" options={[{ value: 'yes', label: 'Assessed: HR marks Pass or Fail' }, { value: 'no', label: 'Not assessed' }]} bind:value={() => (d.assessed ? 'yes' : 'no'), (v) => (d.assessed = v === 'yes')} />
		<Input label="Target audience" required bind:value={d.targetAudience} error={e.targetAudience} helperText="For example: factory floor supervisors" />
		<div class="grid gap-4 md:grid-cols-2">
			<Input label="Number of sessions" type="number" min="1" step="1" required bind:value={d.sessionCount} error={e.sessionCount} />
			<Input label="Session duration (hours)" type="number" min="0.5" step="0.5" required bind:value={d.sessionHours} error={e.sessionHours} />
		</div>
		<Textarea label="What you will learn" required rows={4} bind:value={d.learn} error={e.learn} />
	</div>
{:else}
	<div class="space-y-8">
		<div class="space-y-4">
			<Textarea label="Short description" required rows={2} maxlength={200} bind:value={d.shortDesc} error={e.shortDesc} helperText="{d.shortDesc.length}/200" />
			<Textarea label="Long description" rows={6} bind:value={d.longDesc} />
			<Input label="Banner image URL" type="url" bind:value={d.banner} helperText="Optional, shown on the course page" />
			{#if d.banner}<img src={d.banner} alt="Banner preview" class="max-h-40 w-full rounded-xl object-cover" />{/if}
			<div class="grid gap-4 md:grid-cols-4">
				<Input label="Duration (hours)" type="number" min="0.5" step="0.5" required bind:value={d.durationHours} error={e.durationHours} />
				<Select label="Language" required options={LANGUAGES} bind:value={d.language} error={e.language} />
				<Select label="Difficulty" options={LEVELS} bind:value={d.difficulty} />
				<Input label="Serial number" type="number" min="1" step="1" bind:value={d.serial} />
			</div>
		</div>

		<div>
			<p class="mb-3 text-sm font-bold text-text-primary">Requirements</p>
			<CellGrid cols="md:grid-cols-2">
				{#each FLAGS as f (f.key)}
					<Toggle label={f.label} helperText={f.text} bind:checked={d.flags[f.key]} class="bg-surface px-5 py-4" />
				{/each}
			</CellGrid>
			{#if d.flags.certificate}<div class="mt-4">{@render issueMode()}</div>{/if}
			<div class="mt-4 max-w-xs">
				<Input label="Learning points" type="number" min="0" step="10" bind:value={d.points} helperText="Credited to the learner when they complete the course" />
			</div>
		</div>

		<div class="space-y-3">
			<RadioGroup
				label="Visibility"
				options={[
					{ value: 'public', label: 'Public', description: 'All organizations' },
					{ value: 'selected', label: 'Selected organizations' },
					{ value: 'private', label: 'Private', description: 'One organization' }
				]}
				bind:value={() => d.visibility.mode, setMode}
			/>
			{#if d.visibility.mode === 'selected'}
				<div class="grid gap-2 md:grid-cols-2">
					{#each ORGS as o (o.id)}
						<Checkbox label={o.name} bind:checked={() => d.visibility.orgIds.includes(o.id), (on) => toggleOrg(o.id, on)} />
					{/each}
				</div>
			{:else if d.visibility.mode === 'private'}
				<Select
					label="Organization"
					required
					options={ORGS.map((o) => ({ value: o.id, label: o.name }))}
					bind:value={() => d.visibility.orgIds[0] ?? '', (v) => (d.visibility.orgIds = v ? [String(v)] : [])}
				/>
			{/if}
			{#if e.visibility}<p class="text-xs font-medium text-status-absent" role="alert">{e.visibility}</p>{/if}
		</div>
	</div>
{/if}

<!-- Both kinds: the invitation email (a snapshot goes with every invitation batch) -->
<div class="mt-8 space-y-4">
	<div>
		<p class="text-sm font-bold text-text-primary">Invitation email</p>
		<p class="text-xs text-text-muted">
			Sent when people are invited. Placeholders: {'{{name}}'}, {'{{course}}'}, {'{{start}}'}, {'{{due}}'}{#if d.kind === 'ilt'}, {'{{sessions}}'} (the session dates){/if}.
		</p>
	</div>
	<Input label="Subject" required bind:value={d.email.subject} error={e['email.subject']} />
	<Textarea label="Body" required rows={6} bind:value={d.email.body} error={e['email.body']} />
</div>
