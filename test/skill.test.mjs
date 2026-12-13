import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { estimateTokens } from '../lib/lint.mjs';
import { parseFrontmatter } from '../lib/profiles.mjs';

const skill = readFileSync(new URL('../skills/prompt-writer/SKILL.md', import.meta.url), 'utf8');

test('skill under 1500 tokens', () => {
  assert.ok(estimateTokens(skill) <= 1500, `~${estimateTokens(skill)} tokens`);
});

test('skill states precedence, confidentiality and the gate exit path', () => {
  assert.match(skill, /## Precedence/);
  assert.match(skill, /## Confidential input/);
  assert.match(skill, /at most 2 times/);
  assert.match(skill, /Known gaps:/);
  const { data } = parseFrontmatter(skill);
  assert.equal(data.name, 'prompt-writer');
  assert.ok(data.description.length <= 1024);
});
