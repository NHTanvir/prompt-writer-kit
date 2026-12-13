---
target: gemini
aliases: [google-gemini, gemini-pro, gemini-flash, bard]
source: https://ai.google.dev/gemini-api/docs/prompting-strategies
checked: 2026-12-13
---

Structure: task · context · constraints · output format · done when.

Do:

- Give clear, specific instructions and the input in a separate, labelled section.
- Use a few examples with a consistent format when the pattern matters.
- Add constraints on length, tone and what to include.
- Specify the response format (table, list, JSON with named fields).
- Use prefixes such as "Input:" and "Output:" to mark parts of the prompt.

Avoid:

- Examples that differ in format from each other.
- Relying on it for facts without giving source text.
- Very long prompts that bury the actual task.
