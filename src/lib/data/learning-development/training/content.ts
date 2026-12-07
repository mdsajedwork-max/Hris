// Course content rules: question checks, the content needed to publish, and small video helpers.
import type { CourseContent, ElearningCourse, Question, QuestionType } from './types';

export const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const TRUE_FALSE = () => [
	{ id: 'true', text: 'True' },
	{ id: 'false', text: 'False' }
];

export function blankQuestion(type: QuestionType = 'single'): Question {
	return {
		id: uid('q'),
		type,
		text: '',
		options: type === 'truefalse' ? TRUE_FALSE() : [{ id: uid('o'), text: '' }, { id: uid('o'), text: '' }],
		correct: [],
		marks: 1
	};
}

/** Changing the type: true/false gets its fixed options; single choice keeps at most one answer */
export function retype(q: Question, type: QuestionType): Question {
	if (type === 'truefalse') return { ...q, type, options: TRUE_FALSE(), correct: [] };
	const options = q.type === 'truefalse' ? [{ id: uid('o'), text: '' }, { id: uid('o'), text: '' }] : q.options;
	return { ...q, type, options, correct: type === 'single' ? q.correct.slice(0, 1).filter((c) => options.some((o) => o.id === c)) : q.correct.filter((c) => options.some((o) => o.id === c)) };
}

export function questionErrors(q: Question): Record<string, string> {
	const e: Record<string, string> = {};
	if (!q.text.trim()) e.text = 'Write the question';
	if (q.options.length < 2 || q.options.length > 6) e.options = 'Between 2 and 6 options';
	else if (q.options.some((o) => !o.text.trim())) e.options = 'Fill in every option';
	const n = q.correct.filter((c) => q.options.some((o) => o.id === c)).length;
	if (q.type === 'multi' ? n < 1 : n !== 1) e.correct = q.type === 'multi' ? 'Mark at least one correct answer' : 'Mark the correct answer';
	if (!Number.isInteger(q.marks) || q.marks < 1) e.marks = 'At least 1 mark';
	return e;
}

/** Questions the course's assessment rule asks for, or 0 when no assessment is required */
export const requiredQuestions = (c: Pick<ElearningCourse, 'flags' | 'assessment'>) => (c.flags.preAssessment || c.flags.finalAssessment ? (c.assessment?.questions ?? 0) : 0);

/** Why the course cannot be published yet; empty when its content is ready */
export function contentErrors(c: Pick<ElearningCourse, 'flags' | 'assessment' | 'content'>): string[] {
	const out: string[] = [];
	const lessons = c.content.modules.flatMap((m) => m.lessons);
	if (!c.content.modules.length) out.push('Add at least one module');
	if (!lessons.some((l) => l.video)) out.push('Add at least one lesson with a video');
	const need = requiredQuestions(c);
	if (need && c.content.finalBank.length < need) out.push(`Final assessment has ${c.content.finalBank.length} of ${need} questions`);
	return out;
}

/** Keys of every stored file the content uses */
export const fileIds = (c: CourseContent) => c.modules.flatMap((m) => [m.thumbId, ...m.lessons.map((l) => (l.video?.kind === 'file' ? l.video.fileId : undefined))]).filter((x): x is string => !!x);

/** The embed URL for a YouTube watch / youtu.be / shorts link, else null */
export function youtubeEmbed(url: string): string | null {
	const m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/.exec(url);
	return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}

export const isVideoUrl = (url: string) => /^https?:\/\/\S+\.\S+/.test(url.trim());

export function formatSeconds(s: number): string {
	const t = Math.round(s);
	const h = Math.floor(t / 3600);
	const m = Math.floor((t % 3600) / 60);
	const sec = String(t % 60).padStart(2, '0');
	return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}
