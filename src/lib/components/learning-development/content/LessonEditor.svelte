<!-- Add or edit one lesson (ld-lesson-types-followups): its type (video, text, audio, quiz, assignment) and the fields for it,
	 attachments, and what comes after it (a quiz, test or assignment that must be passed or just taken) -->
<script lang="ts">
	import { onDestroy, untrack } from 'svelte';
	import { Link as LinkIcon, Paperclip, Plus, Trash2 } from '@lucide/svelte';
	import { Button, Input, Modal, RadioGroup, Textarea } from '$lib/components/ui';
	import { putFile } from '$lib/data/learning-development/media';
	import { formatSeconds, isVideoUrl, uid } from '$lib/data/learning-development/training/content';
	import { kindOf, type Attachment, type Brief, type Check, type FollowUp, type Lesson, type LessonKind, type Video } from '$lib/data/learning-development/training/types';
	import VideoPreview from './VideoPreview.svelte';
	import QuestionsModal from './QuestionsModal.svelte';
	import BriefFields from './BriefFields.svelte';

	interface Props {
		/** The lesson to edit, or null for a new one */
		lesson: Lesson | null;
		onsave: (lesson: Lesson) => void;
		onclose: () => void;
	}
	let { lesson, onsave, onclose }: Props = $props();

	const MAX = 500 * 1024 * 1024;
	const MAX_DOC = 25 * 1024 * 1024;
	// The editor works on a copy taken when it opens
	const start: Lesson = untrack(() => (lesson ? JSON.parse(JSON.stringify(lesson)) : { id: uid('l'), title: '', details: '', video: null }));
	const blankBrief = (): Brief => ({ instructions: '', answer: 'both', marks: 10, passMarks: 5 });
	const blankCheck = (): Check => ({ passPct: 70, questions: [] });

	let kind = $state<LessonKind>(kindOf(start));
	let title = $state(start.title);
	let details = $state(start.details);
	let source = $state<'file' | 'link'>(start.video?.kind ?? 'file');
	let link = $state(start.video?.kind === 'link' ? start.video.url : '');
	/** A file picked in this editor, not stored until Save */
	let picked = $state<{ file: File; url: string; seconds: number } | null>(null);
	let body = $state(start.body ?? '');
	let audioSource = $state<'file' | 'link'>(start.audio?.kind ?? 'link');
	let audioLink = $state(start.audio?.kind === 'link' ? start.audio.url : '');
	let audioPicked = $state<File | null>(null);
	let quiz = $state<Check>(start.quiz ?? blankCheck());
	let brief = $state<Brief>(start.assignment ?? blankBrief());
	let mustPass = $state(start.mustPass ?? true);
	let attachments = $state<Attachment[]>(start.attachments ?? []);
	/** Attachment files picked here, stored on Save */
	let newFiles = $state<Record<string, File>>({});
	let linkName = $state('');
	let linkUrl = $state('');
	let follow = $state<'none' | FollowUp['kind']>(start.followUp?.kind ?? 'none');
	let followMust = $state(start.followUp?.mustPass ?? true);
	let followQuiz = $state<Check>(start.followUp?.quiz ?? blankCheck());
	let followBrief = $state<Brief>(start.followUp?.assignment ?? blankBrief());
	/** Which question list is open: the lesson's quiz or the follow-up's */
	let questionsFor = $state<'lesson' | 'follow' | null>(null);
	let errors = $state<Record<string, string>>({});
	let saving = $state(false);
	let open = $state(true);

	const content = $derived(kind === 'video' || kind === 'text' || kind === 'audio');
	const keptFile = $derived(source === 'file' && !picked && start.video?.kind === 'file' ? start.video : null);
	const keptAudio = $derived(audioSource === 'file' && !audioPicked && start.audio?.kind === 'file' ? start.audio : null);
	onDestroy(() => picked && URL.revokeObjectURL(picked.url));

	function pick(file: File) {
		errors = {};
		if (!['video/mp4', 'video/webm'].includes(file.type)) return (errors = { video: 'MP4 or WebM only' });
		if (file.size > MAX) return (errors = { video: 'Videos up to 500 MB' });
		if (picked) URL.revokeObjectURL(picked.url);
		const url = URL.createObjectURL(file);
		picked = { file, url, seconds: 0 };
		// Read the length from the file itself
		const probe = document.createElement('video');
		probe.preload = 'metadata';
		probe.onloadedmetadata = () => picked && picked.url === url && (picked.seconds = probe.duration || 0);
		probe.src = url;
	}
	function pickAudio(file: File) {
		errors = {};
		if (!file.type.startsWith('audio/')) return (errors = { audio: 'An audio file (MP3, M4A, WAV, OGG)' });
		if (file.size > MAX) return (errors = { audio: 'Audio up to 500 MB' });
		audioPicked = file;
	}
	function addFiles(files: FileList | null) {
		errors = {};
		for (const f of files ?? []) {
			if (f.size > MAX_DOC) {
				errors = { attachments: `${f.name} is over 25 MB` };
				continue;
			}
			const id = uid('at');
			newFiles[id] = f;
			attachments = [...attachments, { id, kind: 'file', name: f.name, fileId: '', size: f.size, type: f.type }];
		}
	}
	function addLink() {
		if (!/^https?:\/\/\S+$/.test(linkUrl.trim())) return (errors = { attachments: 'Enter a web address starting with http' });
		attachments = [...attachments, { id: uid('at'), kind: 'link', name: linkName.trim() || linkUrl.trim(), url: linkUrl.trim() }];
		linkName = linkUrl = '';
		errors = {};
	}
	const removeAttachment = (id: string) => ((attachments = attachments.filter((a) => a.id !== id)), delete newFiles[id]);
	const size = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

	async function save() {
		const e: Record<string, string> = {};
		if (!title.trim()) e.title = 'Enter a title';
		if (kind === 'video' && source === 'link' && link.trim() && !isVideoUrl(link)) e.video = 'Enter a video URL';
		if (kind === 'audio' && audioSource === 'link' && audioLink.trim() && !/^https?:\/\//.test(audioLink.trim())) e.audio = 'Enter an audio URL';
		if (kind === 'quiz' && !quiz.questions.length) e.quiz = 'Add at least one question';
		if (kind === 'assignment' && !brief.instructions.trim()) e.brief = 'Enter the instructions';
		if (content && (follow === 'quiz' || follow === 'test') && !followQuiz.questions.length) e.follow = 'Add at least one question';
		if (content && follow === 'assignment' && !followBrief.instructions.trim()) e.followBrief = 'Enter the instructions';
		errors = e;
		if (Object.keys(e).length) return;

		saving = true;
		try {
			let video: Video | null = null;
			if (kind === 'video') {
				if (source === 'link') video = link.trim() ? { kind: 'link', url: link.trim() } : null;
				else if (picked) video = { kind: 'file', fileId: await putFile(picked.file), name: picked.file.name, size: picked.file.size, seconds: picked.seconds };
				else video = keptFile;
			}
			let audio: Video | null = null;
			if (kind === 'audio') {
				if (audioSource === 'link') audio = audioLink.trim() ? { kind: 'link', url: audioLink.trim() } : null;
				else if (audioPicked) audio = { kind: 'file', fileId: await putFile(audioPicked), name: audioPicked.name, size: audioPicked.size, seconds: 0 };
				else audio = keptAudio;
			}
			const stored: Attachment[] = [];
			for (const a of attachments) stored.push(a.kind === 'file' && newFiles[a.id] ? { ...a, fileId: await putFile(newFiles[a.id]) } : a);

			const out: Lesson = { id: start.id, title: title.trim(), details: details.trim(), video, kind };
			if (kind === 'text') out.body = body.trim();
			if (kind === 'audio') out.audio = audio;
			if (kind === 'quiz') Object.assign(out, { quiz: $state.snapshot(quiz), mustPass });
			if (kind === 'assignment') Object.assign(out, { assignment: { ...$state.snapshot(brief), instructions: brief.instructions.trim() }, mustPass });
			if (stored.length) out.attachments = stored;
			if (content && follow !== 'none')
				out.followUp = follow === 'assignment' ? { kind: 'assignment', mustPass: followMust, assignment: { ...$state.snapshot(followBrief), instructions: followBrief.instructions.trim() } } : { kind: follow, mustPass: followMust, quiz: $state.snapshot(followQuiz) };
			onsave(out);
			open = false;
		} catch {
			errors = { attachments: 'Not enough browser storage for these files' };
		} finally {
			saving = false;
		}
	}

	const SECTION = 'space-y-3 border-t border-border-default pt-4';
	const H = 'text-xs font-semibold uppercase tracking-wider text-text-muted';
	const passOptions = [
		{ value: 'must', label: 'Must pass to go on' },
		{ value: 'any', label: 'Taking it is enough' }
	];
</script>

<!-- Builds itself from dots; the parent unmounts it only after the dissolve (onclosed) -->
<Modal bind:open title={lesson ? 'Edit lesson' : 'New lesson'} maxWidth="xl" closeOnClickOutside={false} reveal="dots" onclosed={onclose}>
	<div class="space-y-4">
		<RadioGroup
			label="Type"
			options={[
				{ value: 'video', label: 'Video' },
				{ value: 'text', label: 'Text' },
				{ value: 'audio', label: 'Audio' },
				{ value: 'quiz', label: 'Quiz only' },
				{ value: 'assignment', label: 'Assignment only' }
			]}
			bind:value={() => kind, (v) => ((kind = v as LessonKind), (errors = {}))}
		/>
		<Input label="Title" required bind:value={title} error={errors.title} />
		<Textarea label="Details" rows={3} bind:value={details} helperText="What the lesson covers, shown under it" />

		{#if kind === 'video'}
			<RadioGroup
				label="Video"
				options={[
					{ value: 'file', label: 'Upload a file' },
					{ value: 'link', label: 'Paste a link' }
				]}
				bind:value={() => source, (v) => ((source = v as 'file' | 'link'), (errors = {}))}
			/>
			{#if source === 'file'}
				<div class="flex flex-wrap items-center gap-3">
					<label class="inline-flex cursor-pointer items-center rounded-lg border border-border-default px-3 py-1.5 text-xs font-semibold text-text-secondary hover:bg-inset">
						{picked || keptFile ? 'Replace video' : 'Choose video'}
						<input type="file" accept="video/mp4,video/webm" class="hidden" onchange={(e) => e.currentTarget.files?.[0] && pick(e.currentTarget.files[0])} />
					</label>
					{#if picked}
						<span class="text-xs text-text-secondary">{picked.file.name} · {picked.seconds ? formatSeconds(picked.seconds) : 'reading length…'}</span>
					{:else if keptFile}
						<span class="text-xs text-text-secondary">{keptFile.name} · {formatSeconds(keptFile.seconds)}</span>
					{:else}
						<span class="text-xs text-text-muted">MP4 or WebM, up to 500 MB</span>
					{/if}
				</div>
			{:else}
				<Input label="Video link" type="url" bind:value={link} helperText="YouTube or a direct video URL" />
			{/if}
			{#if errors.video}<p class="text-xs font-medium text-status-absent" role="alert">{errors.video}</p>{/if}
			{#if picked}
				<VideoPreview src={picked.url} />
			{:else if source === 'file' && keptFile}
				<VideoPreview video={keptFile} />
			{:else if source === 'link' && isVideoUrl(link)}
				<VideoPreview video={{ kind: 'link', url: link.trim() }} />
			{/if}
		{:else if kind === 'text'}
			<Textarea label="Text" rows={10} bind:value={body} helperText="## heading · - bullet · 1. numbered step · > tip · a blank line starts a new paragraph" />
		{:else if kind === 'audio'}
			<RadioGroup
				label="Audio"
				options={[
					{ value: 'file', label: 'Upload a file' },
					{ value: 'link', label: 'Paste a link' }
				]}
				bind:value={() => audioSource, (v) => ((audioSource = v as 'file' | 'link'), (errors = {}))}
			/>
			{#if audioSource === 'file'}
				<div class="flex flex-wrap items-center gap-3">
					<label class="inline-flex cursor-pointer items-center rounded-lg border border-border-default px-3 py-1.5 text-xs font-semibold text-text-secondary hover:bg-inset">
						{audioPicked || keptAudio ? 'Replace audio' : 'Choose audio'}
						<input type="file" accept="audio/*" class="hidden" onchange={(e) => e.currentTarget.files?.[0] && pickAudio(e.currentTarget.files[0])} />
					</label>
					<span class="text-xs {audioPicked || keptAudio ? 'text-text-secondary' : 'text-text-muted'}">{audioPicked?.name ?? keptAudio?.name ?? 'MP3, M4A, WAV or OGG'}</span>
				</div>
			{:else}
				<Input label="Audio link" type="url" bind:value={audioLink} helperText="A direct link to an audio file" />
			{/if}
			{#if errors.audio}<p class="text-xs font-medium text-status-absent" role="alert">{errors.audio}</p>{/if}
		{:else if kind === 'quiz'}
			<div class="flex flex-wrap items-center gap-3 rounded-lg border border-border-default px-3 py-2">
				<p class="flex-1 text-sm text-text-primary">{quiz.questions.length} question{quiz.questions.length === 1 ? '' : 's'} · pass {quiz.passPct}%</p>
				<Button variant="outline" size="sm" onclick={() => (questionsFor = 'lesson')}>{quiz.questions.length ? 'Edit questions' : 'Add questions'}</Button>
			</div>
			{#if errors.quiz}<p class="text-xs font-medium text-status-absent" role="alert">{errors.quiz}</p>{/if}
			<RadioGroup label="Result" options={passOptions} bind:value={() => (mustPass ? 'must' : 'any'), (v) => (mustPass = v === 'must')} />
		{:else}
			<BriefFields bind:brief error={errors.brief} />
			<RadioGroup label="Result" options={passOptions} bind:value={() => (mustPass ? 'must' : 'any'), (v) => (mustPass = v === 'must')} />
		{/if}

		<!-- Attachments -->
		<div class={SECTION}>
			<p class={H}>Attachments</p>
			{#if attachments.length}
				<ul class="divide-y divide-border-default rounded-lg border border-border-default">
					{#each attachments as a (a.id)}
						<li class="flex items-center gap-3 px-3 py-2">
							{#if a.kind === 'link'}<LinkIcon class="h-4 w-4 shrink-0 text-text-muted" />{:else}<Paperclip class="h-4 w-4 shrink-0 text-text-muted" />{/if}
							<span class="min-w-0 flex-1 truncate text-sm text-text-primary">{a.name}</span>
							<span class="shrink-0 text-[11px] text-text-muted">{a.kind === 'link' ? 'Link' : size(a.size)}</span>
							<button type="button" class="rounded-md p-1 text-text-muted hover:text-status-absent" aria-label="Remove {a.name}" onclick={() => removeAttachment(a.id)}><Trash2 class="h-4 w-4" /></button>
						</li>
					{/each}
				</ul>
			{/if}
			<div class="flex flex-wrap items-end gap-2">
				<label class="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-border-default px-3 text-xs font-semibold text-text-secondary hover:bg-inset">
					<Plus class="h-3.5 w-3.5" /> Add files
					<input type="file" multiple class="hidden" onchange={(e) => addFiles(e.currentTarget.files)} />
				</label>
				<div class="min-w-40 flex-1"><Input label="Link name" bind:value={linkName} /></div>
				<div class="min-w-48 flex-1"><Input label="Link address" type="url" bind:value={linkUrl} /></div>
				<Button variant="outline" size="sm" disabled={!linkUrl.trim()} onclick={addLink}>Add link</Button>
			</div>
			{#if errors.attachments}<p class="text-xs font-medium text-status-absent" role="alert">{errors.attachments}</p>{/if}
		</div>

		<!-- After this lesson -->
		{#if content}
			<div class={SECTION}>
				<p class={H}>After this lesson</p>
				<RadioGroup
					label="The learner then takes"
					options={[
						{ value: 'none', label: 'Nothing' },
						{ value: 'quiz', label: 'A quiz' },
						{ value: 'test', label: 'A test' },
						{ value: 'assignment', label: 'An assignment' }
					]}
					bind:value={() => follow, (v) => ((follow = v as typeof follow), (errors = {}))}
				/>
				{#if follow !== 'none'}
					<RadioGroup label="Result" options={passOptions} bind:value={() => (followMust ? 'must' : 'any'), (v) => (followMust = v === 'must')} />
					{#if follow === 'assignment'}
						<BriefFields bind:brief={followBrief} error={errors.followBrief} />
					{:else}
						<div class="flex flex-wrap items-center gap-3 rounded-lg border border-border-default px-3 py-2">
							<p class="flex-1 text-sm text-text-primary">{followQuiz.questions.length} question{followQuiz.questions.length === 1 ? '' : 's'} · pass {followQuiz.passPct}%</p>
							<Button variant="outline" size="sm" onclick={() => (questionsFor = 'follow')}>{followQuiz.questions.length ? 'Edit questions' : 'Add questions'}</Button>
						</div>
						{#if errors.follow}<p class="text-xs font-medium text-status-absent" role="alert">{errors.follow}</p>{/if}
					{/if}
					<p class="text-xs text-text-muted">It opens once the lesson is done. The learner can't go to the next lesson until it is {followMust ? 'passed' : 'taken'}.</p>
				{/if}
			</div>
		{/if}
	</div>

	{#snippet footer()}
		<div class="flex justify-end gap-2">
			<Button variant="outline" size="sm" disabled={saving} onclick={() => (open = false)}>Cancel</Button>
			<Button size="sm" loading={saving} disabled={saving} onclick={save}>{saving ? 'Saving files…' : 'Save lesson'}</Button>
		</div>
	{/snippet}
</Modal>

{#if questionsFor}
	{@const target = questionsFor === 'lesson' ? quiz : followQuiz}
	<QuestionsModal
		title={questionsFor === 'lesson' ? 'Quiz questions' : `${follow === 'test' ? 'Test' : 'Quiz'} after the lesson`}
		subtitle={title || 'New lesson'}
		questions={target.questions}
		passPct={target.passPct}
		onsave={(questions, passPct) => {
			const next = { questions, passPct: passPct ?? target.passPct };
			if (questionsFor === 'lesson') quiz = next;
			else followQuiz = next;
		}}
		onclose={() => (questionsFor = null)}
	/>
{/if}
