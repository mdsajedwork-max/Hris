// Self-check for resolveChecklist: node --experimental-strip-types scripts/checklist.check.ts
import assert from 'node:assert/strict';
import { resolveChecklist, type DeptList } from '../src/lib/data/self-exit/checklist.ts';

const global = ['Email and login ID disabled', 'ID card'];
const depts: DeptList[] = [
	{ dept: 'sales ', mode: 'add', items: ['CRM access removed', 'id card'] },
	{ dept: 'Production', mode: 'replace', items: ['Helmet', 'Boots'] }
];

assert.deepEqual(resolveChecklist(global, depts, 'Sales'), ['Email and login ID disabled', 'ID card', 'CRM access removed'], 'add mode, name match, duplicate dropped');
assert.deepEqual(resolveChecklist(global, depts, 'Production'), ['Helmet', 'Boots'], 'replace mode');
assert.deepEqual(resolveChecklist(global, depts, 'Finance'), global, 'no department list: global');
assert.deepEqual(resolveChecklist(undefined, undefined, 'Sales'), [], 'nothing set: empty');
console.log('checklist self-check passed');
