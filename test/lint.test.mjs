import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { estimateTokens, lint } from '../lib/lint.mjs';

const dir = fileURLToPath(new URL('./fixtures/prompts/', import.meta.url));
const read = (p) => readFileSync(join(dir, p), 'utf8');
const rules = (text, opts) => lint(text, opts).findings.map((f) => f.rule);

test('lint flags missing output format', () => {
  assert.ok(rules(read('bad/no-format.md')).includes('missing-output-format'));
});

test('lint flags missing success criteria', () => {
  assert.ok(rules(read('bad/no-criteria.md')).includes('missing-success-criteria'));
  assert.ok(!rules(read('bad/no-criteria.md'), { skipCriteria: true }).includes('missing-success-criteria'));
});

test('lint flags conflicting length instructions', () => {
  const f = lint(read('bad/conflict.md')).findings.find((x) => x.rule === 'conflicting-instructions');
  assert.ok(f);
  assert.equal(f.line, 3);
  assert.match(f.message, /brief/);
});

test('lint flags vague words with line numbers', () => {
  const f = lint(read('bad/vague.md')).findings.filter((x) => x.rule === 'vague-word');
  assert.deepEqual(
    f.map((x) => x.message.match(/"(.+?)"/)[1].toLowerCase()),
    ['better', 'some', 'good', 'etc.'],
  );
  assert.ok(f.every((x) => x.line === 1));
});

test('lint flags undelimited pasted data', () => {
  const f = lint(read('bad/undelimited.md')).findings.find((x) => x.rule === 'undelimited-data');
  assert.ok(f);
  assert.equal(f.line, 3);
});

test('lint ignores data inside fences and tags', () => {
  const text = 'Explain the error. Return one paragraph. Done when: the cause is named.\n\n```\nfunction a() {\n  return b;\n}\nsome good stuff etc.\n```\n';
  assert.deepEqual(rules(text), []);
});

test('lint good fixtures are clean', () => {
  for (const file of readdirSync(join(dir, 'good'))) {
    assert.deepEqual(lint(read(`good/${file}`)).findings, [], file);
  }
});

test('lint bad fixtures all have findings', () => {
  for (const file of readdirSync(join(dir, 'bad'))) {
    assert.ok(lint(read(`bad/${file}`)).findings.length > 0, file);
  }
});

test('lint flags prompts over the token limit', () => {
  const text = `${read('good/cursor-refactor.md')}\n${'Context line about the system.\n'.repeat(200)}`;
  assert.ok(rules(text, { maxTokens: 500 }).includes('too-long'));
  assert.equal(estimateTokens('abcdefgh'), 2);
});

test('lint rejects non-string input', () => {
  assert.throws(() => lint(null), TypeError);
});
