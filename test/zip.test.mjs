import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildSkillZip, checkSkillZip, crc32, createZip, readZip } from '../lib/zip.mjs';

const skillDir = fileURLToPath(new URL('../skills/prompt-writer', import.meta.url));

test('zip has top-level folder and valid frontmatter', () => {
  const out = join(mkdtempSync(join(tmpdir(), 'pwk-')), 'skill.zip');
  const r = buildSkillZip(skillDir, out);
  assert.deepEqual(r.errors, []);
  assert.equal(r.folder, 'prompt-writer');
  const entries = readZip(readFileSync(out));
  assert.ok(entries.every((e) => e.name.startsWith('prompt-writer/')));
  assert.ok(entries.some((e) => e.name === 'prompt-writer/SKILL.md'));
  assert.ok(entries.some((e) => e.name === 'prompt-writer/profiles/cursor.md'));
});

test('zip check rejects root files and bad frontmatter', () => {
  const rootFiles = createZip([{ name: 'SKILL.md', data: Buffer.from('---\nname: a\ndescription: b\n---\n') }]);
  assert.ok(checkSkillZip(rootFiles).errors.length > 0);
  const longName = createZip([{ name: `${'a'.repeat(65)}/SKILL.md`, data: Buffer.from(`---\nname: ${'a'.repeat(65)}\ndescription: ${'d'.repeat(1025)}\n---\n`) }]);
  const errors = checkSkillZip(longName).errors.join('\n');
  assert.match(errors, /max 64/);
  assert.match(errors, /max 1024/);
});

test('crc32 matches the known check value', () => {
  assert.equal(crc32(Buffer.from('123456789')), 0xcbf43926);
});
