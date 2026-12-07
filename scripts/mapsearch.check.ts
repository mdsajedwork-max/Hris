// Self-check for the mind map search: node --experimental-strip-types scripts/mapsearch.check.ts
import assert from 'node:assert/strict';
import { matchScore, stem } from '../src/lib/mindmap/search.ts';

assert.equal(stem('resigning'), 'resign');
assert.equal(stem('resignation'), 'resign');
// As written: in the label beats a topic match
assert.equal(matchScore('exit desk', 'Exit Desk'), 0);
assert.ok(matchScore('payment', 'Payment') !== null);
// Everyday words through topics
assert.ok(matchScore('money', 'Settlement Top Sheet') !== null, 'money -> settlement');
assert.ok(matchScore('laptop', 'IT') !== null, 'laptop -> IT');
assert.ok(matchScore('quit', 'Submit the resignation') !== null, 'quit -> resignation');
assert.ok(matchScore('boss', 'Release the supervisor clearance') !== null, 'boss -> supervisor');
assert.ok(matchScore('late', 'Overdue tab') !== null, 'late -> overdue');
assert.ok(matchScore('excel', 'Export CSV') !== null, 'excel -> csv');
// Stems: "resigning" finds "resignation"
assert.ok(matchScore('resigning', 'Submit the resignation') !== null);
// Every word must match something
assert.equal(matchScore('laptop pizza', 'IT'), null);
// Note/who match ranks below a label match
assert.ok(matchScore('canteen', 'Canteen')! < matchScore('canteen', 'Release', 'Canteen staff')!);
// Topic match ranks below a direct one
assert.ok(matchScore('pay', 'Pay online')! < matchScore('pay', 'Settlement')!);

// Word starts only: laptop -> IT must not match 'Submit'
assert.equal(matchScore('laptop', 'Submit the form'), null);

console.log('mapsearch ok');
