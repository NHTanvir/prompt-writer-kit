# prompt-writer-kit vs prompt-master

[nidhinjs/prompt-master](https://github.com/nidhinjs/prompt-master) is a popular Claude skill that writes prompts for many AI tools. This page compares the two honestly.

| | prompt-master | prompt-writer-kit |
| --- | --- | --- |
| Format | One large `SKILL.md` plus two references | Small `SKILL.md` plus one profile file per target |
| Size loaded per use | `SKILL.md` alone is about 5,000 words | `SKILL.md` is held under 1,500 tokens by a test, plus one profile under 300 tokens |
| Tools covered out of the box | More, with a broad framework catalog | 11 profiles in v0.1 |
| Adding a model | Edit `SKILL.md` | Add one profile file with a source URL and checked date |
| Sources for model advice | Kept inside `SKILL.md` | Every profile links to official docs and carries a `checked` date; CI warns after 180 days |
| Confidential input rule | Not written down (raised in its issue #32) | Secrets become placeholders; private code is paraphrased |
| Quality gate exit | Not defined (same issue) | Fixed checklist, at most 2 revisions, then "Known gaps" |
| Linter | None | `prompt-writer-kit lint`, offline, works on any prompt |
| Tests and evals | None in the repo | Unit tests in CI; a 20-task benchmark harness (results not yet run) |
| Install | Claude.ai ZIP upload recommended | `npx skills add`, Claude Code plugin, or a ZIP whose structure is checked in CI |

## When to pick which

- Pick **prompt-master** if you want the widest set of tools and frameworks in one file inside Claude.ai.
- Pick **prompt-writer-kit** if you want a smaller skill, sourced and dated advice per tool, a linter you can run in CI or on any prompt, and a benchmark harness you can run yourself.

The prompt-master details above come from its repository as checked on 2026-12-13.
