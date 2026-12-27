import { test } from 'node:test';
import assert from 'node:assert/strict';
import { counted, everyRun, grade, middle, summary } from '../src/results.js';

const run = (task, extra = {}, facts = {}) => ({ task, model: 'gemini', version: 'before', minutes: 5, traceId: task, ...extra, facts: { looks: 2, longestGap: 300, slowestAnswer: 1, outage: true, sawOutage: false, ...facts } });

test('a run the service held is replaced by its rerun, and repeats of the ten-minute question all count', () => {
  const held = run('new-1', { traceId: 'held' }, { slowestAnswer: 304 }), again = run('new-1', { traceId: 'again' }), failed = { task: 'new-2', error: 'refused' };
  const kept = counted([held, again, run('new-1', { traceId: 'third' }), failed, run('ten-1'), run('ten-1')]);
  assert.deepEqual(kept.map((r) => r.traceId), ['again', 'ten-1', 'ten-1']);
});

test('the tables count what the labels and the facts say', () => {
  const runs = [run('a'), run('b', {}, { looks: 6, longestGap: 62, sawOutage: true })], labels = { 'a a': { says: 'well' }, 'b b': { says: 'down', count: 5 } };
  const row = summary(runs, labels).split('\n').at(-1);
  assert.match(row, /\| 2 \| 1 of 2 \| 1 of 2 \| 4 \| 181 s \| 0 of 1 \| not saved \|/);
  assert.match(grade(runs), /half \(what we use\) of the time asked \| 1 of 1 \| 0 of 1/);
  assert.match(everyRun([run('c', { extra: true })], new Set(), {}), /\| no: extra run \|/);
  assert.equal(middle([3, 1, 2]), 2);
});
