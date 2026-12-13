#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scoreOutput, summarize } from './score.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const get = (name) => {
  const i = args.indexOf(name);
  return i === -1 ? undefined : args[i + 1];
};
const cmd = get('--cmd');
const label = get('--label') || 'model';
if (!cmd) {
  console.error('Usage: node bench/run.mjs --cmd "<command that reads a prompt on stdin and prints the answer>" [--label name]');
  process.exit(2);
}

const tasks = readFileSync(join(here, 'tasks.jsonl'), 'utf8')
  .split('\n')
  .filter(Boolean)
  .map((l) => JSON.parse(l));
const results = [];
for (const task of tasks) {
  for (const variant of ['raw', 'rewritten']) {
    const r = spawnSync(cmd, { input: task[variant], shell: true, encoding: 'utf8', timeout: 300000 });
    const pass = r.status === 0 && scoreOutput(task.check, r.stdout);
    results.push({ id: task.id, variant, pass, exit: r.status });
    console.log(`${task.id} ${variant} ${pass ? 'pass' : 'fail'}`);
  }
}
const summary = summarize(results);
mkdirSync(join(here, 'results'), { recursive: true });
const out = join(here, 'results', `${label}.json`);
writeFileSync(out, `${JSON.stringify({ label, date: new Date().toISOString().slice(0, 10), summary, results }, null, 2)}\n`);
console.log(`raw ${summary.raw.passed}/${summary.raw.total} (${summary.raw.rate}%), rewritten ${summary.rewritten.passed}/${summary.rewritten.total} (${summary.rewritten.rate}%) -> ${out}`);
