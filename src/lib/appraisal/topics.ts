import type { Topic } from '$lib/data/appraisalMockData';

export function weightTotal(topics: Topic[]): number {
	return topics.reduce((s, t) => s + (Number.isFinite(t.weight) ? t.weight : 0), 0);
}

/** At least one topic, every topic titled, whole-number weights 0-100, total exactly 100% */
export function topicsValid(topics: Topic[]): boolean {
	return (
		topics.length > 0 &&
		topics.every((t) => t.title.trim() !== '' && Number.isInteger(t.weight) && t.weight >= 0 && t.weight <= 100) &&
		weightTotal(topics) === 100
	);
}

export function cloneTopics(topics: Topic[]): Topic[] {
	return topics.map((t) => ({ ...t }));
}

export function newTopicId(): string {
	return `T-${Math.random().toString(36).slice(2, 8)}`;
}
