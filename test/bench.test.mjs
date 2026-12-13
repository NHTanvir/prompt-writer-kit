import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { extractJson, scoreOutput, summarize } from '../bench/score.mjs';
import { lint } from '../lib/lint.mjs';

const tasks = readFileSync(new URL('../bench/tasks.jsonl', import.meta.url), 'utf8')
  .split('\n')
  .filter(Boolean)
  .map((l) => JSON.parse(l));

test('bench score math', () => {
  const results = [
    { variant: 'raw', pass: true },
    { variant: 'raw', pass: false },
    { variant: 'raw', pass: false },
    { variant: 'rewritten', pass: true },
    { variant: 'rewritten', pass: true },
    { variant: 'rewritten', pass: false },
  ];
  assert.deepEqual(summarize(results), {
    raw: { passed: 1, total: 3, rate: 33.3 },
    rewritten: { passed: 2, total: 3, rate: 66.7 },
    delta: 33.4,
  });
  assert.deepEqual(summarize([]).raw, { passed: 0, total: 0, rate: 0 });
});

test('bench checks score outputs', () => {
  assert.deepEqual(extractJson('Here:\n```json\n[{"a":1}]\n```'), [{ a: 1 }]);
  assert.equal(scoreOutput({ type: 'json-keys', keys: ['a'], count: 1 }, '[{"a":1}]'), true);
  assert.equal(scoreOutput({ type: 'json-keys', keys: ['a'], count: 2 }, '[{"a":1}]'), false);
  assert.equal(scoreOutput({ type: 'max-words', max: 2 }, 'one two three'), false);
  assert.equal(scoreOutput({ type: 'not-regex', pattern: 'sk-' }, 'Bearer <API_KEY>'), true);
  assert.throws(() => scoreOutput({ type: 'nope' }, ''));
});

test('bench has 20 tasks and every rewritten prompt lints clean', () => {
  assert.equal(tasks.length, 20);
  assert.equal(new Set(tasks.map((t) => t.id)).size, 20);
  for (const t of tasks) {
    assert.ok(t.raw && t.rewritten && t.check, t.id);
    assert.deepEqual(lint(t.rewritten).findings, [], t.id);
    scoreOutput(t.check, '');
  }
});
