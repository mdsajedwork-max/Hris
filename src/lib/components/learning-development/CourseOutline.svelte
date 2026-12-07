<!-- An e-learning course's content, read only, for admins (ld-manage-course-view): the learner outline's solid panel,
	 each module with its lessons (type icon, follow-up, attachments) and module quiz -->
<script lang="ts">
	import { ClipboardList, CornerDownRight, FileQuestion, FileText, Headphones, Paperclip, PlayCircle } from '@lucide/svelte';
	import { kindOf, LESSON_KIND_LABEL, type ElearningCourse } from '$lib/data/learning-development/training/types';

	let { course }: { course: ElearningCourse } = $props();

	const ICON = { video: PlayCircle, text: FileText, audio: Headphones, quiz: FileQuestion, assignment: ClipboardList };
	const FOLLOW = { quiz: 'Quiz', test: 'Test', assignment: 'Assignment' } as const;
	const lessons = $derived(course.content.modules.reduce((n, m) => n + m.lessons.length, 0));
</script>

{#if course.content.modules.length}
	<div class="divide-y divide-border-default overflow-hidden rounded-xl border border-border-default bg-surface">
		{#each course.content.modules as m, mi (m.id)}
			<div class="flex items-center gap-3 bg-inset/60 px-4 py-3">
				<span class="min-w-0 flex-1">
					<span class="block text-[11px] font-semibold uppercase tracking-wider text-text-muted">Module {mi + 1}</span>
					<span class="block truncate text-sm font-bold text-text-primary">{m.title}</span>
				</span>
				<span class="shrink-0 text-xs text-text-muted">{m.lessons.length} lesson{m.lessons.length === 1 ? '' : 's'}</span>
			</div>
			{#each m.lessons as l (l.id)}
				{@const Icon = ICON[kindOf(l)]}
				<div class="flex items-center gap-3 px-4 py-2.5 text-sm">
					<Icon class="h-4 w-4 shrink-0 text-text-muted" />
					<span class="min-w-0 flex-1 truncate text-text-primary">{l.title}</span>
					<span class="hidden shrink-0 text-xs text-text-muted sm:inline">{LESSON_KIND_LABEL[kindOf(l)]}{(kindOf(l) === 'quiz' || kindOf(l) === 'assignment') && l.mustPass ? ' · must pass' : ''}</span>
					{#if l.followUp}<span class="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary"><CornerDownRight class="h-3 w-3" />{FOLLOW[l.followUp.kind]}{l.followUp.mustPass ? ' · must pass' : ''}</span>{/if}
					{#if l.attachments?.length}<span class="inline-flex shrink-0 items-center gap-1 text-xs text-text-muted"><Paperclip class="h-3.5 w-3.5" />{l.attachments.length} file{l.attachments.length === 1 ? '' : 's'}</span>{/if}
				</div>
			{/each}
			{#if m.quiz?.questions.length}
				<div class="flex items-center gap-3 px-4 py-2.5 text-sm">
					<FileQuestion class="h-4 w-4 shrink-0 text-text-muted" />
					<span class="flex-1 font-semibold text-text-primary">Module quiz</span>
					<span class="text-xs text-text-muted">{m.quiz.questions.length} questions · pass {m.quiz.passPct}%</span>
				</div>
			{/if}
		{/each}
	</div>
	<p class="mt-2 text-xs text-text-muted">{course.content.modules.length} modules · {lessons} lessons · edit with Edit content.</p>
{:else}
	<p class="rounded-xl border border-dashed border-border-default p-6 text-center text-sm text-text-muted">No content yet. Add modules and lessons with Edit content.</p>
{/if}
