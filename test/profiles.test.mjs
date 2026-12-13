import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { findProfile, loadProfiles, MAX_PROFILE_TOKENS, parseFrontmatter, validateProfile } from '../lib/profiles.mjs';

const dir = fileURLToPath(new URL('../skills/prompt-writer/profiles/', import.meta.url));
const profiles = loadProfiles(dir);
const TODAY = '2026-12-13';

test('ships 11 built-in profiles', () => {
  assert.equal(profiles.length, 11);
});

test('profiles require source and checked', () => {
  for (const p of profiles) assert.deepEqual(validateProfile(p, { today: TODAY }).errors, [], p.file);
  const missing = validateProfile({ file: 'x.md', data: { target: 'x' }, body: 'Do: x' }, { today: TODAY });
  assert.ok(missing.errors.includes('missing "source"'));
  assert.ok(missing.errors.includes('missing "checked"'));
  const bad = validateProfile({ data: { target: 'x', source: 'http://x', checked: '13/12/2026' }, body: '' }, { today: TODAY });
  assert.equal(bad.errors.length, 2);
});

test('profile staleness warning after 180 days', () => {
  const p = parseFrontmatter('---\ntarget: x\nsource: https://example.com\nchecked: 2026-01-01\n---\nbody');
  assert.deepEqual(validateProfile(p, { today: '2026-06-30' }).warnings, []);
  assert.equal(validateProfile(p, { today: '2026-06-29', maxAgeDays: 179 }).warnings.length, 0);
  assert.equal(validateProfile(p, { today: '2026-07-01' }).warnings.length, 1);
  assert.match(validateProfile(p, { today: '2026-07-01' }).warnings[0], /181 days/);
});

test('profile under 300 tokens', () => {
  for (const p of profiles) assert.ok(validateProfile(p, { today: TODAY }).tokens <= MAX_PROFILE_TOKENS, p.file);
  const big = validateProfile({ data: { target: 'x', source: 'https://x', checked: TODAY }, body: 'x'.repeat(1300) }, { today: TODAY });
  assert.ok(big.errors.some((e) => e.includes('max 300')));
});

test('profiles resolve by target and alias', () => {
  assert.equal(findProfile(profiles, 'Cursor-Agent').data.target, 'cursor');
  assert.equal(findProfile(profiles, 'mj').data.target, 'midjourney');
  assert.equal(findProfile(profiles, 'nope'), undefined);
});
