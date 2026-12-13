# prompt-writer-kit: AI prompt writer skill and prompt linter for Claude, ChatGPT, Cursor and more

Turn a rough ask into a first-try prompt for any AI tool — with sourced model profiles, a prompt linter and a benchmark harness.

```bash
npx skills add NHTanvir/prompt-writer-kit
# "write a Claude Code prompt to add OAuth login"
npx prompt-writer-kit lint my-prompt.md
```

## What you get

- **A small skill** (`skills/prompt-writer/SKILL.md`, under 1,500 tokens): find the target tool, ask at most 3 questions, draft, check against a fixed gate, revise at most twice, deliver one copyable prompt.
- **11 target profiles** (`skills/prompt-writer/profiles/`): Claude, Claude Code, ChatGPT, Codex, Cursor, Copilot, Gemini, Midjourney, SDXL, Sora and a generic fallback. Each is under 300 tokens, links to the official docs it is based on and carries a `checked` date. Only the matching profile is loaded.
- **`prompt-writer-kit lint`**: an offline, zero-dependency checker for any prompt.
- **A benchmark harness** (`bench/`): 20 tasks with machine-checkable answers, raw vs rewritten prompt. Results: not yet run.

## Install

| Where | How |
| --- | --- |
| Any agent that supports skills | `npx skills add NHTanvir/prompt-writer-kit` |
| Claude Code plugin | `/plugin marketplace add NHTanvir/prompt-writer-kit`, then `/plugin install prompt-writer-kit@prompt-writer-kit` |
| Claude Code, by hand | Copy `skills/prompt-writer/` into `~/.claude/skills/` |
| Claude.ai | Run `npx prompt-writer-kit zip` (or `node bin/prompt-writer-kit.mjs zip` in a clone) and upload `dist/prompt-writer-kit.zip` |

The ZIP has one top-level `prompt-writer/` folder. The build refuses to write it if the skill name is over 64 characters, the description is over 1,024 characters or the name does not match the folder.

The linter needs Node.js 22 or newer and has no runtime dependencies. The npm package is not published yet; until it is, run the CLI from a clone with `node bin/prompt-writer-kit.mjs`.

## Using the skill

Ask in plain words and name the tool:

- "Write a Claude Code prompt to add OAuth login."
- "Make this a Midjourney prompt: a lighthouse in a storm, moody."
- "Rewrite my ChatGPT prompt so it returns JSON."

You get back one fenced prompt, a line like `Cursor · goal, files, done-when · ~180 tokens`, and a "Known gaps" list only if the quality gate did not fully pass.

Rules the skill follows:

- **Precedence**: your request, then the target profile, then the general rules.
- **Confidential input**: secrets and personal data become placeholders; private code is paraphrased when the target is a third-party tool.
- **Quality gate**: a fixed checklist, at most 2 revisions, then delivery with known gaps listed.

## Using the linter

```bash
npx prompt-writer-kit lint prompt.md            # human-readable
npx prompt-writer-kit lint --json a.md b.md     # JSON
cat prompt.md | npx prompt-writer-kit lint -    # stdin
npx prompt-writer-kit lint --no-criteria mj.md  # image/video prompts
```

| Rule | Flags |
| --- | --- |
| `missing-output-format` | No word about what the answer should look like |
| `missing-success-criteria` | No "Done when" or other success test |
| `conflicting-instructions` | "brief" with "detailed", "formal" with "casual" |
| `vague-word` | good, nice, some, etc., stuff, things, better, properly, ... |
| `undelimited-data` | 3+ lines of code, logs, JSON or CSV outside a fence or tags |
| `too-long` | Estimated tokens (characters / 4) over `--max-tokens` (default 4000) |

Text inside code fences, `"""` blocks and XML-style tags is treated as data and not checked for vague words. Exit codes: 0 clean, 1 findings, 2 bad input.

The rules are simple heuristics. They catch common gaps fast; they do not judge whether a prompt is good.

## Other commands

```bash
npx prompt-writer-kit profiles         # list targets, sources and checked dates
npx prompt-writer-kit check-profiles   # validate profiles; warns when checked > 180 days ago
npx prompt-writer-kit zip              # build the Claude.ai ZIP
```

## Comparison

| | prompt-master | prompt-writer-kit |
| --- | --- | --- |
| Core file | One `SKILL.md` of about 5,000 words | `SKILL.md` under 1,500 tokens + one profile |
| Tools out of the box | More | 11 |
| Adding a model | Edit `SKILL.md` | Add one profile file |
| Per-tool files with source and date | No, one file | Yes, CI-checked |
| Linter / tests | No | Yes |
| Benchmark | No | Harness shipped, results not yet run |

Pick [prompt-master](https://github.com/nidhinjs/prompt-master) if you want its broad single-file framework catalog inside Claude.ai. Pick prompt-writer-kit if you want a smaller skill, sourced profiles and a linter you can run anywhere. Details: [docs/vs-prompt-master.md](docs/vs-prompt-master.md).

## Docs

- [How do I write a good prompt for Claude Code?](docs/faq/write-a-claude-code-prompt.md)
- [How do I write a Cursor prompt to refactor code?](docs/faq/write-a-cursor-refactor-prompt.md)
- [Why does my prompt need success criteria?](docs/faq/why-success-criteria.md)
- [How do I keep confidential code out of prompts for other AI tools?](docs/faq/keep-confidential-code-out.md)
- [How do I add a new model profile?](docs/faq/add-a-model-profile.md)
- [Benchmark](docs/benchmark.md)

## Development

```bash
npm ci
npm test               # node --test, no network
npm run lint           # biome + markdownlint
npm run check-profiles
```

New targets arrive as profile PRs; see [How do I add a new model profile?](docs/faq/add-a-model-profile.md).

## License

MIT
