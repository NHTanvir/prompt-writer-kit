---
target: claude-code
aliases: [claude code, claude-cli]
source: https://www.anthropic.com/engineering/claude-code-best-practices
checked: 2026-12-13
---

Structure: goal · files and areas in scope · constraints · how to verify · done when.

Do:

- Name the files, functions and commands involved.
- Say which tests or checks to run and that they must pass.
- For larger work, ask it to explore and write a plan before editing code.
- State what must not change (public API, other modules, formatting).
- Mention project conventions it should follow, or point to the CLAUDE.md file.

Avoid:

- "Fix the bug" with no symptom, steps to reproduce or error text.
- Pasting whole files it can read itself; give paths instead.
- Asking for commits, pushes or deploys unless the user wants that.
