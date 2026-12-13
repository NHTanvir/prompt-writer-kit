# Benchmark

Status: **not yet run.** No results are published until the harness has been run by hand on real models.

## What it measures

`bench/tasks.jsonl` holds 20 tasks. Each has:

- `raw`: a short, rough request, the way people often type it.
- `rewritten`: the same request written with the skill's rules (task, format, "Done when", delimiters).
- `check`: a machine check of the answer (JSON keys and count, regex, word limit).

The score is the first-attempt pass rate of `raw` against `rewritten` on the same model.

Every `rewritten` prompt must lint clean; a unit test enforces this.

## How to run it

Point `--cmd` at any command that reads a prompt on stdin and prints the answer on stdout:

```bash
node bench/run.mjs --cmd "your-llm-cli --model some-model" --label some-model
```

Results go to `bench/results/<label>.json` (ignored by git) with per-task pass/fail and a summary.

## Limits

- 20 tasks is small; treat a few points of difference as noise.
- The checks test format and simple correctness, not the quality of prose.
- The rewritten prompts were written by hand from the skill's rules, not generated live by the skill.

## Results

Not yet run.
