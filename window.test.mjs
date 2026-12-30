import test from 'node:test';
import assert from 'node:assert/strict';
import { assessWindow } from './window.mjs';

const start = '2026-03-01T00:00:00Z', end = '2026-03-01T01:00:00Z';
const row = (source, captured = start) => ({ source, captured });
const run = (records, changes) => assessWindow({ inventory: ['a', 'b'], start, end, records, ...changes });
const good = [row('a'), row('b', end)];

test('CA-7 includes both window endpoints', () => assert.equal(run(good).status, 'COMPLETE'));
test('duplicates cannot fill an inventory gap', () => {
  assert.deepEqual(run([row('a'), row('a')]).missing, ['b']);
  assert.equal(run([]).status, 'GAP');
});
test('stale records are distinct from missing ones', () => {
  const old = row('a', '2026-02-28T23:59:59Z');
  assert.deepEqual(run([old]).stale, ['a']);
  assert.deepEqual(run([...good, old]), run([old, ...good]));
  assert.equal(run([...good, old]).status, 'COMPLETE');
});
test('future evidence cannot count as current', () => {
  const late = row('b', '2026-03-01T01:00:01Z');
  assert.equal(run([...good, late]).status, 'REVIEW');
  assert.deepEqual(run([row('a'), late]).missing, ['b']);
});
test('unexpected sources survive gap prioritization', () => {
  assert.equal(run([...good, row('c')]).status, 'REVIEW');
  const result = run([row('c')]);
  assert.equal(result.status, 'GAP');
  assert.deepEqual(result.unexpected, ['c']);
});
test('missing or ambiguous input stops evaluation', () => {
  for (const bad of [null, [null], [row('a', '2026-02-30T00:00:00Z')], [row('a', 'yesterday')]]) {
    assert.equal(run(bad).status, 'UNKNOWN');
  }
  for (const change of [{inventory: []}, {inventory: ['a','a']}, {start: end, end: start}]) {
    assert.equal(run(good, change).status, 'UNKNOWN');
  }
});
test('no raw fields enter the result', () => {
  assert.deepEqual(run([{ ...row('a'), note: 'omit-me' }, row('b')]), run(good));
});
