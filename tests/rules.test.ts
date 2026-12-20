import test from 'node:test';
import assert from 'node:assert/strict';
import { heuristicExtract, decide, looksSensitive, matchesRule, jaccard } from '../lib/memory/rules.ts';

const none = { include: [], exclude: [], labels: [] };

test('extracts and labels a preference', () => {
  const r = heuristicExtract('Always book a window seat while booking a flight, I hate aisle seats.', none);
  assert.ok(r.length >= 1);
  assert.ok(r.some((c) => c.labels.includes('travel')));
  assert.ok(r.every((c) => !/\bI\b/.test(c.content)));
});
test('exclude rules drop matching facts', () => {
  const r = heuristicExtract('I like vegetarian meals. My passport number is on file.', { include: [], exclude: ['Passport and ID numbers'], labels: [] });
  assert.equal(r.length, 1);
  assert.match(r[0].content, /vegetarian/i);
});
test('include rules keep only matching facts', () => {
  const r = heuristicExtract('I am allergic to peanuts. I like jazz.', { include: ['allergy'], exclude: [], labels: [] });
  assert.equal(r.length, 1);
});
test('card numbers are never stored', () => {
  assert.ok(looksSensitive('my card is 4111 1111 1111 1111'));
  assert.equal(heuristicExtract('I pay with card 4111 1111 1111 1111', none).length, 0);
});
test('truth maintenance: changed fact supersedes, same fact is a duplicate, unrelated is new', () => {
  const ex = [{ id: 'a', content: 'User lives in London' }, { id: 'b', content: 'User likes jazz' }];
  assert.deepEqual(decide('User lives in Paris', ex), { kind: 'supersede', existingId: 'a' });
  assert.deepEqual(decide('user likes jazz.', ex), { kind: 'duplicate', existingId: 'b' });
  assert.deepEqual(decide('User owns a bicycle shop', ex), { kind: 'new' });
});
test('similarity helpers', () => {
  assert.ok(jaccard('window seat only', 'window seat') > 0.5);
  assert.ok(matchesRule('My passport number is X', 'Passport and ID numbers'));
});
