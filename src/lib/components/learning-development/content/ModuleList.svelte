<!-- The course's modules: add, rename, describe, reorder, delete, thumbnail; each holds lessons and an optional quiz -->
<script lang="ts">
	import { ArrowDown, ArrowUp, ChevronDown, ClipboardList, FileQuestion, FileText, Headphones, ImagePlus, Pencil, Plus, Trash2, Video as VideoIcon, Link as LinkIcon } from '@lucide/svelte';
	import { Button } from '$lib/components/ui';
	import CellGrid from '$lib/components/self-exit/shared/CellGrid.svelte';
	import { FIELD } from '$lib/components/exit-settings/fieldClass';
	import { putFile } from '$lib/data/learning-development/media';
	import { formatSeconds, uid } from '$lib/data/learning-development/training/content';
	import { trainingStore as store } from '$lib/data/learning-development/training/store.svelte';
	import { kindOf, LESSON_KIND_LABEL, type ElearningCourse, type Lesson, type Module, type Question } from '$lib/data/learning-development/training/types';
	import LessonEditor from './LessonEditor.svelte';
	import MediaImg from './MediaImg.svelte';
	import QuestionsModal from './QuestionsModal.svelte';

	let { course }: { course: ElearningCourse } = $props();
	const modules = $derived(course.content.modules);

	let openId = $state('');
	let newTitle = $state('');
	let thumbError = $state<Record<string, string>>({});
	/** Lesson editor: which module, and which lesson (null = new) */
	let lessonEdit = $state<{ moduleId: string; lesson: Lesson | null } | null>(null);
	let quizEdit = $state<Module | null>(null);

	const edit = (change: Parameters<typeof store.editContent>[1], note: string) => store.editContent(course.id, change, note);
	const mod = (c: { modules: Module[] }, id: string) => c.modules.find((m) => m.id === id)!;
	const swap = <T,>(list: T[], i: number, d: -1 | 1) => ([list[i], list[i + d]] = [list[i + d], list[i]]);
	const icon = 'flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-inset hover:text-text-primary disabled:opacity-30';

	function addModule(e: SubmitEvent) {
		e.preventDefault();
		const title = newTitle.trim();
		if (!title) return;
		const id = uid('m');
		edit((c) => c.modules.push({ id, title, description: '', lessons: [] }), `added module ${title}`);
		newTitle = '';
		openId = id;
	}

	function rename(m: Module, title: string) {
		if (!title.trim() || title.trim() === m.title) return;
		edit((c) => (mod(c, m.id).title = title.trim()), `renamed module ${m.title} to ${title.trim()}`);
	}

	function remove(m: Module) {
		if (!confirm(`Delete module "${m.title}" with its ${m.lessons.length} lessons${m.quiz ? ' and quiz' : ''}?`)) return;
		edit((c) => (c.modules = c.modules.filter((x) => x.id !== m.id)), `deleted module ${m.title}`);
	}

	async function setThumb(m: Module, file: File) {
		thumbError[m.id] = '';
		if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return (thumbError[m.id] = 'PNG, JPG or WebP only');
		if (file.size > 5 * 1024 * 1024) return (thumbError[m.id] = 'Images up to 5 MB');
		try {
			const id = await putFile(file);
			edit((c) => (mod(c, m.id).thumbId = id), `thumbnail for ${m.title}`);
		} catch {
			thumbError[m.id] = 'Not enough browser storage for this image';
		}
	}

	function saveLesson(moduleId: string, lesson: Lesson) {
		const isNew = !mod(course.content, moduleId).lessons.some((l) => l.id === lesson.id);
		edit((c) => {
			const ls = mod(c, moduleId).lessons;
			const i = ls.findIndex((l) => l.id === lesson.id);
			if (i < 0) ls.push(lesson);
			else ls[i] = lesson;
		}, `${isNew ? 'added' : 'edited'} lesson ${lesson.title}`);
		// The editor closes itself; lessonEdit clears in onclose once its dissolve has played
	}

	function saveQuiz(m: Module, questions: Question[], passPct = 60) {
		edit((c) => (mod(c, m.id).quiz = { passPct, questions }), `quiz for ${m.title} (${questions.length} questions)`);
	}

	// One line per lesson (ld-lesson-types-followups): type and its content, attachments, and the follow-up
	function lessonMeta(l: Lesson) {
		const k = kindOf(l);
		const own =
			k === 'video' ? (!l.video ? 'No video' : l.video.kind === 'file' ? `${l.video.name} · ${formatSeconds(l.video.seconds)}` : l.video.url)
			: k === 'text' ? (l.body ? `${l.body.length} characters` : 'No text')
			: k === 'audio' ? (l.audio ? (l.audio.kind === 'file' ? l.audio.name : l.audio.url) : 'No audio')
			: k === 'quiz' ? `${l.quiz?.questions.length ?? 0} questions${l.mustPass ? ' · must pass' : ''}`
			: `${l.assignment?.marks ?? 0} marks${l.mustPass ? ' · must pass' : ''}`;
		const f = l.followUp;
		const after = f ? ` · then ${f.kind}${f.kind === 'assignment' ? '' : ` ${f.quiz?.questions.length ?? 0} Q`}${f.mustPass ? ', must pass' : ''}` : '';
		const files = l.attachments?.length ? ` · ${l.attachments.length} attachment${l.attachments.length === 1 ? '' : 's'}` : '';
		return `${LESSON_KIND_LABEL[k]} · ${own}${after}${files}`;
	}
	/** A lesson missing its main content shows amber */
	const lacking = (l: Lesson) => ({ video: !l.video, text: !l.body, audio: !l.audio, quiz: !l.quiz?.questions.length, assignment: !l.assignment })[kindOf(l)];
	const KIND_ICON = { video: VideoIcon, text: FileText, audio: Headphones, quiz: FileQuestion, assignment: ClipboardList };
</script>

<div class="space-y-4">
	{#if modules.length}
		<CellGrid cols="grid-cols-1">
			{#each modules as m, i (m.id)}
				{@const open = openId === m.id}
				<div class="bg-surface">
					<!-- Module row -->
					<div class="flex flex-wrap items-center gap-3 px-4 py-3">
						<div class="flex flex-col">
							<button type="button" class="{icon} h-5" disabled={i === 0} onclick={() => edit((c) => swap(c.modules, i, -1), `moved module ${m.title} up`)} aria-label="Move module up"><ArrowUp class="h-3.5 w-3.5" /></button>
							<button type="button" class="{icon} h-5" disabled={i === modules.length - 1} onclick={() => edit((c) => swap(c.modules, i, 1), `moved module ${m.title} down`)} aria-label="Move module down"><ArrowDown class="h-3.5 w-3.5" /></button>
						</div>
						{#if m.thumbId}<MediaImg id={m.thumbId} class="aspect-video w-20 rounded-md object-cover" />{:else}<div class="flex aspect-video w-20 items-center justify-center rounded-md bg-inset text-text-muted"><ImagePlus class="h-4 w-4" /></div>{/if}
						<button type="button" class="min-w-0 flex-1 text-left" onclick={() => (openId = open ? '' : m.id)} aria-expanded={open}>
							<p class="truncate text-sm font-bold text-text-primary"><span class="mr-2 text-text-muted">{i + 1}</span>{m.title}</p>
							<p class="text-[11px] text-text-muted">{m.lessons.length} lesson{m.lessons.length === 1 ? '' : 's'}{m.quiz ? ` · quiz ${m.quiz.questions.length} questions` : ''}</p>
						</button>
						<button type="button" class={icon} onclick={() => (openId = open ? '' : m.id)} aria-label={open ? 'Collapse' : 'Expand'}><ChevronDown class="h-4 w-4 transition-transform {open ? 'rotate-180' : ''}" /></button>
						<button type="button" class="{icon} hover:text-status-absent" onclick={() => remove(m)} aria-label="Delete module {m.title}"><Trash2 class="h-4 w-4" /></button>
					</div>

					{#if open}
						<div class="space-y-5 border-t border-border-default px-4 py-4 sm:pl-14">
							<div class="grid gap-3 md:grid-cols-[1fr_auto]">
								<div class="space-y-2">
									<input class="{FIELD} w-full font-semibold" aria-label="Module name" value={m.title} onchange={(e) => rename(m, e.currentTarget.value)} />
									<textarea class="{FIELD} h-auto w-full py-2" rows="2" placeholder="Short description" aria-label="Module description" value={m.description} onchange={(e) => edit((c) => (mod(c, m.id).description = e.currentTarget.value.trim()), `described module ${m.title}`)}></textarea>
								</div>
								<div class="space-y-1">
									<label class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border-default px-3 py-1.5 text-xs font-semibold text-text-secondary hover:bg-inset">
										<ImagePlus class="h-3.5 w-3.5" /> {m.thumbId ? 'Replace thumbnail' : 'Add thumbnail'}
										<input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" onchange={(e) => e.currentTarget.files?.[0] && setThumb(m, e.currentTarget.files[0])} />
									</label>
									{#if m.thumbId}<button type="button" class="block text-[11px] text-text-muted hover:text-status-absent" onclick={() => edit((c) => delete mod(c, m.id).thumbId, `removed thumbnail of ${m.title}`)}>Remove thumbnail</button>{/if}
									{#if thumbError[m.id]}<p class="text-xs font-medium text-status-absent" role="alert">{thumbError[m.id]}</p>{/if}
								</div>
							</div>

							<!-- Lessons -->
							<div>
								<p class="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">Lessons</p>
								{#if m.lessons.length}
									<ul class="divide-y divide-border-default rounded-lg border border-border-default">
										{#each m.lessons as l, j (l.id)}
											{@const Icon = kindOf(l) === 'video' && l.video?.kind === 'link' ? LinkIcon : KIND_ICON[kindOf(l)]}
											<li class="flex items-center gap-3 px-3 py-2">
												<Icon class="h-4 w-4 shrink-0 {lacking(l) ? 'text-status-late-text' : 'text-text-muted'}" />
												<div class="min-w-0 flex-1">
													<p class="truncate text-sm text-text-primary">{l.title}</p>
													<p class="truncate text-[11px] {lacking(l) ? 'text-status-late-text' : 'text-text-muted'}">{lessonMeta(l)}</p>
												</div>
												<button type="button" class={icon} disabled={j === 0} onclick={() => edit((c) => swap(mod(c, m.id).lessons, j, -1), `moved lesson ${l.title} up`)} aria-label="Move lesson up"><ArrowUp class="h-4 w-4" /></button>
												<button type="button" class={icon} disabled={j === m.lessons.length - 1} onclick={() => edit((c) => swap(mod(c, m.id).lessons, j, 1), `moved lesson ${l.title} down`)} aria-label="Move lesson down"><ArrowDown class="h-4 w-4" /></button>
												<button type="button" class={icon} onclick={() => (lessonEdit = { moduleId: m.id, lesson: l })} aria-label="Edit lesson {l.title}"><Pencil class="h-4 w-4" /></button>
												<button type="button" class="{icon} hover:text-status-absent" onclick={() => confirm(`Delete lesson "${l.title}"?`) && edit((c) => (mod(c, m.id).lessons = mod(c, m.id).lessons.filter((x) => x.id !== l.id)), `deleted lesson ${l.title}`)} aria-label="Delete lesson {l.title}"><Trash2 class="h-4 w-4" /></button>
											</li>
										{/each}
									</ul>
								{:else}
									<p class="text-xs text-text-muted">No lessons yet.</p>
								{/if}
								<Button variant="soft" size="sm" class="mt-2" onclick={() => (lessonEdit = { moduleId: m.id, lesson: null })}>
									{#snippet leadingIcon()}<Plus class="h-3.5 w-3.5" />{/snippet}
									Add lesson
								</Button>
							</div>

							<!-- Quiz -->
							<div>
								<p class="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">Quiz</p>
								{#if m.quiz}
									<div class="flex flex-wrap items-center gap-3 rounded-lg border border-border-default px-3 py-2">
										<p class="flex-1 text-sm text-text-primary">{m.quiz.questions.length} questions · pass {m.quiz.passPct}%</p>
										<Button variant="outline" size="sm" onclick={() => (quizEdit = m)}>Edit questions</Button>
										<button type="button" class="text-xs font-semibold text-text-muted hover:text-status-absent" onclick={() => confirm(`Remove the quiz of "${m.title}"?`) && edit((c) => delete mod(c, m.id).quiz, `removed quiz of ${m.title}`)}>Remove quiz</button>
									</div>
								{:else}
									<Button variant="outline" size="sm" onclick={() => (quizEdit = m)}>
										{#snippet leadingIcon()}<Plus class="h-3.5 w-3.5" />{/snippet}
										Add quiz
									</Button>
								{/if}
							</div>
						</div>
					{/if}
				</div>
			{/each}
		</CellGrid>
	{:else}
		<p class="rounded-xl border border-dashed border-border-default p-6 text-center text-sm text-text-muted">No modules yet. Add the first one below.</p>
	{/if}

	<form class="flex flex-wrap gap-2" onsubmit={addModule}>
		<input class="{FIELD} min-w-60 flex-1" placeholder="New module name" aria-label="New module name" bind:value={newTitle} />
		<Button type="submit" size="sm" class="h-10" disabled={!newTitle.trim()}>
			{#snippet leadingIcon()}<Plus class="h-3.5 w-3.5" />{/snippet}
			Add module
		</Button>
	</form>
</div>

{#if lessonEdit}
	{@const target = lessonEdit}
	<LessonEditor lesson={target.lesson} onsave={(l) => saveLesson(target.moduleId, l)} onclose={() => (lessonEdit = null)} />
{/if}

{#if quizEdit}
	{@const m = quizEdit}
	<QuestionsModal title="Quiz · {m.title}" subtitle="Practice questions at the end of the module." questions={m.quiz?.questions ?? []} passPct={m.quiz?.passPct ?? 60} onsave={(qs, pass) => saveQuiz(m, qs, pass)} onclose={() => (quizEdit = null)} />
{/if}
