import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { estimateTokens } from './lint.mjs';

export const MAX_PROFILE_TOKENS = 300;
export const MAX_AGE_DAYS = 180;

export function parseFrontmatter(text) {
  const m = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: text };
  const data = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([\w-]+):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if (value.startsWith('[') && value.endsWith(']')) {
      value = value
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    } else {
      value = value.replace(/^["']|["']$/g, '');
    }
    data[kv[1]] = value;
  }
  return { data, body: m[2] };
}

export function loadProfiles(dir) {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((file) => ({ file, ...parseFrontmatter(readFileSync(join(dir, file), 'utf8')) }));
}

export function daysBetween(from, to) {
  return Math.floor((Date.parse(to) - Date.parse(from)) / 86400000);
}

export function validateProfile(profile, { today = new Date().toISOString().slice(0, 10), maxAgeDays = MAX_AGE_DAYS } = {}) {
  const errors = [];
  const warnings = [];
  const d = profile.data || {};
  if (!d.target) errors.push('missing "target"');
  if (!d.source) errors.push('missing "source"');
  else if (!/^https:\/\/\S+$/.test(d.source)) errors.push('"source" must be an https URL');
  if (!d.checked) errors.push('missing "checked"');
  else if (!/^\d{4}-\d\d-\d\d$/.test(d.checked) || Number.isNaN(Date.parse(d.checked))) errors.push('"checked" must be YYYY-MM-DD');
  else {
    const age = daysBetween(d.checked, today);
    if (age > maxAgeDays) warnings.push(`checked ${age} days ago (over ${maxAgeDays}): re-read the source and update`);
    if (age < 0) errors.push('"checked" is in the future');
  }
  if (d.aliases !== undefined && !Array.isArray(d.aliases)) errors.push('"aliases" must be a list');
  if (profile.file && d.target && profile.file !== `${d.target}.md`) errors.push(`file name should be ${d.target}.md`);
  const tokens = estimateTokens(profile.body || '');
  if (tokens > MAX_PROFILE_TOKENS) errors.push(`body is ~${tokens} tokens (max ${MAX_PROFILE_TOKENS})`);
  return { errors, warnings, tokens };
}

export function findProfile(profiles, name) {
  const key = String(name).toLowerCase();
  return profiles.find((p) => p.data.target === key || (p.data.aliases || []).includes(key));
}
