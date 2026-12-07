import {
	COMMENT_REQUIRED_AT_OR_ABOVE,
	COMMENT_REQUIRED_AT_OR_BELOW,
	type EmployeeAppraisal,
	type GradeBand,
	type ScoreWeights,
	type Topic
} from '$lib/data/appraisalMockData';

/** Ratings are whole percentages 0-100 */
export function isValidRating(v: unknown): v is number {
	return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 100;
}

/** Very low or very high ratings must be justified */
export function commentRequired(pct: number | undefined): boolean {
	return pct != null && (pct <= COMMENT_REQUIRED_AT_OR_BELOW || pct >= COMMENT_REQUIRED_AT_OR_ABOVE);
}

/** Percent → points on the 5-point result scale (100% = 5.00) */
export function toPoints(pct: number): number {
	return round2(pct / 20);
}

/** Topic-weighted average (percent) of the rated topics, or null when nothing is rated */
export function weightedAvg(ratings: Record<string, number>, topics: Topic[]): number | null {
	let sum = 0;
	let weight = 0;
	for (const t of topics) {
		const r = ratings[t.id];
		if (r == null) continue;
		const w = t.weight || 1;
		sum += r * w;
		weight += w;
	}
	return weight > 0 ? sum / weight : null;
}

export interface ScoreBreakdown {
	/** Component averages in percent */
	selfAvg: number | null;
	supervisorAvg: number | null;
	corp: number | null;
	/** Effective weights after redistributing missing components, percentages */
	weights: ScoreWeights;
	/** Points each component adds to the final score */
	contributions: { self: number; supervisor: number; corp: number };
	/** Weighted final percentage */
	finalPercent: number;
	/** Final result in points out of 5 */
	final: number;
}

/**
 * Final % = Self avg % × Self weight + Supervisor avg % × Supervisor weight + Corp % × Corp weight;
 * final points = Final % ÷ 20. A component with no data (e.g. self-rating not submitted) is
 * dropped and its weight redistributed proportionally over the others.
 */
export function finalScore(a: EmployeeAppraisal, weights: ScoreWeights): ScoreBreakdown {
	const selfAvg = a.self.submitted ? weightedAvg(a.self.ratings, a.topics) : null;
	const supervisorAvg = a.supervisor.submitted ? weightedAvg(a.supervisor.ratings, a.topics) : null;
	const corp = a.corpPercent ?? null;

	const parts = [
		{ key: 'self' as const, value: selfAvg, weight: weights.self },
		{ key: 'supervisor' as const, value: supervisorAvg, weight: weights.supervisor },
		{ key: 'corp' as const, value: corp, weight: weights.corp }
	];
	const available = parts.filter((p) => p.value != null).reduce((s, p) => s + p.weight, 0);

	const effective: ScoreWeights = { self: 0, supervisor: 0, corp: 0 };
	const contributions = { self: 0, supervisor: 0, corp: 0 };
	let finalPercent = 0;
	for (const p of parts) {
		if (p.value == null || available === 0) continue;
		effective[p.key] = (p.weight / available) * 100;
		const pct = p.value * (effective[p.key] / 100);
		finalPercent += pct;
		contributions[p.key] = pct / 20;
	}

	return { selfAvg, supervisorAvg, corp, weights: effective, contributions, finalPercent: round2(finalPercent), final: toPoints(finalPercent) };
}
export function gradeFor(score: number, scale: GradeBand[]): GradeBand {
	const sorted = [...scale].sort((a, b) => b.min - a.min);
	return sorted.find((b) => score >= b.min) ?? sorted[sorted.length - 1];
}

export function round2(n: number): number {
	// Round via exponent notation to avoid float artefacts (4.105 -> 4.11, not 4.10)
	return Number(Math.round(Number(`${n.toFixed(10)}e2`)) + 'e-2');
}
