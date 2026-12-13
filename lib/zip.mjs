import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { parseFrontmatter } from './profiles.mjs';

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

export function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function listFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...listFiles(full));
    else out.push(full);
  }
  return out;
}

export function createZip(entries) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, 'utf8');
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(0x21, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(0x21, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt32LE(offset, 42);
    locals.push(local, nameBuf, data);
    centrals.push(central, nameBuf);
    offset += 30 + nameBuf.length + data.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cd.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}

export function readZip(buf) {
  const endAt = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (endAt < 0) throw new Error('not a zip file');
  const count = buf.readUInt16LE(endAt + 10);
  let p = buf.readUInt32LE(endAt + 16);
  const entries = [];
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('bad central directory');
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const localAt = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    const lName = buf.readUInt16LE(localAt + 26);
    const lExtra = buf.readUInt16LE(localAt + 28);
    const start = localAt + 30 + lName + lExtra;
    entries.push({ name, method, data: method === 0 ? buf.subarray(start, start + size) : null });
    p += 46 + nameLen + extraLen + commentLen;
  }
  return entries;
}

export function checkSkillZip(buf) {
  const errors = [];
  const entries = readZip(buf);
  const tops = new Set(entries.map((e) => e.name.split('/')[0]));
  if (entries.some((e) => !e.name.includes('/'))) errors.push('files at the zip root: everything must sit inside one top-level folder');
  if (tops.size !== 1) errors.push(`expected one top-level folder, found ${tops.size}`);
  const folder = [...tops][0];
  const skill = entries.find((e) => e.name === `${folder}/SKILL.md`);
  if (!skill) {
    errors.push(`missing ${folder}/SKILL.md`);
    return { errors, folder, entries };
  }
  if (!skill.data) {
    errors.push('SKILL.md is compressed; cannot check it');
    return { errors, folder, entries };
  }
  const { data } = parseFrontmatter(skill.data.toString('utf8'));
  if (!data.name) errors.push('SKILL.md frontmatter has no name');
  else {
    if (data.name.length > 64) errors.push(`name is ${data.name.length} chars (max 64)`);
    if (!/^[a-z0-9-]+$/.test(data.name)) errors.push('name must be lowercase letters, digits and hyphens');
    if (data.name !== folder) errors.push(`name "${data.name}" must match folder "${folder}"`);
  }
  if (!data.description) errors.push('SKILL.md frontmatter has no description');
  else if (data.description.length > 1024) errors.push(`description is ${data.description.length} chars (max 1024)`);
  return { errors, folder, entries };
}

export function buildSkillZip(skillDir, outFile) {
  const folder = skillDir.split(sep).filter(Boolean).pop();
  const entries = listFiles(skillDir).map((full) => ({
    name: `${folder}/${relative(skillDir, full).split(sep).join('/')}`,
    data: readFileSync(full),
  }));
  const buf = createZip(entries);
  const result = checkSkillZip(buf);
  if (result.errors.length === 0) {
    mkdirSync(dirname(outFile), { recursive: true });
    writeFileSync(outFile, buf);
  }
  return { ...result, outFile, bytes: buf.length };
}
