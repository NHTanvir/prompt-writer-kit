---
target: generic
aliases: [other, default, llm, any]
source: https://platform.openai.com/docs/guides/prompt-engineering
checked: 2026-12-13
---

Structure: task · context · constraints · output format · done when.

Do:

- State the task in the first sentence.
- Give only the context the tool needs, delimited from instructions.
- Name the format, length and audience of the answer.
- End with a "Done when" line a person can check.
- Say which target you assumed so the user can correct it.

Avoid:

- Tool-specific syntax you are not sure the target supports.
- Vague words (good, some, better, etc.).
- Conflicting instructions about length or tone.
