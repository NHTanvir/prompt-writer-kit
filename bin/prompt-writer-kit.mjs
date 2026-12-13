#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_MAX_TOKENS, formatFindings, lint } from '../lib/lint.mjs';
import { loadProfiles, MAX_AGE_DAYS, validateProfile } from '../lib/profiles.mjs';
import { buildSkillZip } from '../lib/zip.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const skillDir = join(root, 'skills', 'prompt-writer');
const profileDir = join(skillDir, 'profiles');

const HELP = `Usage: prompt-writer-kit <command> [options]

Commands:
  lint <file...|->        Check prompts. Options: --json, --max-tokens N (default ${DEFAULT_MAX_TOKENS}), --no-criteria
  profiles                List built-in target profiles
  check-profiles          Validate profiles. Options: --today YYYY-MM-DD, --max-age N (default ${MAX_AGE_DAYS}), --strict
  zip                     Build the Claude.ai skill ZIP. Options: --out PATH (default dist/prompt-writer-kit.zip)

Exit codes: 0 clean, 1 findings or errors, 2 bad input.`;

function option(args, name, fallback) {
  const i = args.indexOf(name);
  if (i === -1) return fallback;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
}

function flag(args, name) {
  const i = args.indexOf(name);
  if (i === -1) return false;
  args.splice(i, 1);
  return true;
}

function runLint(args) {
  const json = flag(args, '--json');
  const skipCriteria = flag(args, '--no-criteria');
  const maxTokens = Number(option(args, '--max-tokens', DEFAULT_MAX_TOKENS));
  if (args.length === 0 || !Number.isFinite(maxTokens)) {
    console.error('lint needs at least one file (or - for stdin) and a numeric --max-tokens');
    return 2;
  }
  const results = [];
  for (const file of args) {
    let text;
    try {
      text = readFileSync(file === '-' ? 0 : file, 'utf8');
    } catch (err) {
      console.error(`cannot read ${file}: ${err.code || err.message}`);
      return 2;
    }
    results.push({ file, ...lint(text, { maxTokens, skipCriteria }) });
  }
  if (json) console.log(JSON.stringify(results, null, 2));
  else for (const r of results) console.log(formatFindings(r.file, r));
  return results.some((r) => r.findings.length) ? 1 : 0;
}

function runProfiles() {
  for (const p of loadProfiles(profileDir)) {
    const aliases = (p.data.aliases || []).join(', ');
    console.log(`${p.data.target}${aliases ? ` (${aliases})` : ''}  checked ${p.data.checked}  ${p.data.source}`);
  }
  return 0;
}

function runCheckProfiles(args) {
  const today = option(args, '--today', undefined);
  const maxAgeDays = Number(option(args, '--max-age', MAX_AGE_DAYS));
  const strict = flag(args, '--strict');
  let errors = 0;
  let warnings = 0;
  for (const p of loadProfiles(profileDir)) {
    const r = validateProfile(p, { today, maxAgeDays });
    for (const e of r.errors) console.log(`error ${p.file}: ${e}`);
    for (const w of r.warnings) console.log(`warning ${p.file}: ${w}`);
    errors += r.errors.length;
    warnings += r.warnings.length;
  }
  console.log(`${errors} error(s), ${warnings} warning(s)`);
  return errors || (strict && warnings) ? 1 : 0;
}

function runZip(args) {
  const out = resolve(option(args, '--out', join(root, 'dist', 'prompt-writer-kit.zip')));
  const r = buildSkillZip(skillDir, out);
  if (r.errors.length) {
    for (const e of r.errors) console.error(`error: ${e}`);
    return 1;
  }
  console.log(`wrote ${r.outFile} (${r.entries.length} files, ${r.bytes} bytes, folder ${r.folder}/)`);
  return 0;
}

const [command, ...rest] = process.argv.slice(2);
const commands = { lint: runLint, profiles: runProfiles, 'check-profiles': runCheckProfiles, zip: runZip };
if (!command || command === '-h' || command === '--help') {
  console.log(HELP);
  process.exitCode = command ? 0 : 2;
} else if (!commands[command]) {
  console.error(`unknown command: ${command}\n\n${HELP}`);
  process.exitCode = 2;
} else {
  process.exitCode = commands[command](rest);
}
