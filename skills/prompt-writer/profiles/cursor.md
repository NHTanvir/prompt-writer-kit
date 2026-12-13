---
target: cursor
aliases: [cursor-agent, cursor-ai]
source: https://docs.cursor.com
checked: 2026-12-13
---

Structure: goal · files in scope · constraints · done when.

Do:

- Name files and symbols so they can be attached with `@` (for example `@src/auth.ts`).
- Say which tests to run or add and what result is expected.
- State what must not change (public types, other files, styling).
- For multi-file work, ask for a short plan first, then the edits.
- Mention project rules in `.cursor/rules` if they apply.

Avoid:

- "Improve it" or "make it cleaner" with no measure.
- Asking for unrelated refactors in the same prompt.
- Pasting large files that can be referenced instead.
