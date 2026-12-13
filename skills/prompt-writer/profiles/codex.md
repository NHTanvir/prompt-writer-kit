---
target: codex
aliases: [openai-codex, codex-cli]
source: https://developers.openai.com/codex
checked: 2026-12-13
---

Structure: task · repository context (paths, commands) · constraints · verification · done when.

Do:

- Point to exact files, modules and entry points.
- Give the commands to build, lint and test, and say they must pass.
- Keep one task per prompt; split large changes into steps.
- Say how the change should be shown: a diff, a summary of edits or a pull request description.
- Mention AGENTS.md if the repository has one.

Avoid:

- Open-ended asks such as "clean up the codebase".
- Leaving out how to check the work.
- Pasting secrets or environment files.
