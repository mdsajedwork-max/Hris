// Self-check for the offboarding analytics core: node --experimental-strip-types scripts/analytics.check.ts
import assert from 'node:assert/strict';
import { aggregateInterview, filterRows, stageSpans, tenureBand, toCsv, type Column, type Row } from '../src/lib/data/exit-cases/analyticsCore.ts';

// Tenure bands: joining date to last working day
assert.equal(tenureBand('2024-01-10', '2026-03-01'), '1–3 years', '2 years');
assert.equal(tenureBand('2026-01-10', '2026-11-01'), 'Under 1 year');
assert.equal(tenureBand('2021-11-25', '2026-11-24'), '3–5 years', 'a day short of 5 years');
assert.equal(tenureBand('2019-01-01', '2026-01-01'), '5+ years');

// Stage spans: a missing entry time is skipped, never counted; the last reached stage runs to the end
const spans = stageSpans([undefined, '2026-11-01', undefined, '2026-11-10', undefined], '2026-11-20');
assert.deepEqual(spans, [{ index: 3, from: '2026-11-10', to: '2026-11-20' }], 'gap before stage 3 skips stage 1');
assert.equal(stageSpans(['a', 'b', 'c'], 'z').length, 3);

// Exit interview: under 3 answers is hidden, and nothing identifies a case
const qs = [
	{ id: 'culture', text: 'Culture', kind: 'rating' as const },
	{ id: 'rejoin', text: 'Rejoin', kind: 'choice' as const, options: ['Yes', 'No'] },
	{ id: 'tip', text: 'Tip', kind: 'text' as const }
];
const stats = aggregateInterview([
	{ questions: qs, answers: { culture: '4', rejoin: 'Yes', tip: 'b' } },
	{ questions: qs, answers: { culture: '2', rejoin: 'No' } },
	{ questions: qs, answers: { culture: '3', rejoin: 'Yes', tip: 'a' } }
]);
const culture = stats.find((s) => s.id === 'culture')!;
assert.ok(!culture.hidden && culture.kind === 'rating' && culture.average === 3, 'rating average');
assert.ok(stats.find((s) => s.id === 'tip')!.hidden, '2 answers are hidden');
assert.ok(!JSON.stringify(stats).match(/ownerId|reference|fullName/), 'no case identity in the result');

// CSV quoting
const cols: Column[] = [{ key: 'a', label: 'Name', kind: 'text' }, { key: 'b', label: 'Note', kind: 'text' }];
const rows: Row[] = [{ cells: { a: 'Rakib', b: 'Said "hi", left' }, f: {} }];
assert.equal(toCsv(cols, rows), 'Name,Note\r\nRakib,"Said ""hi"", left"');

// Filters
const fr: Row[] = [
	{ cells: {}, f: { dept: 'Sales', submitted: '2026-11-20' } },
	{ cells: {}, f: { dept: 'IT', submitted: '2026-01-05' } }
];
assert.equal(filterRows(fr, { dept: 'Sales' }, '2026-11-24').length, 1);
assert.equal(filterRows(fr, { period: '30' }, '2026-11-24').length, 1);

console.log('analytics ok');
