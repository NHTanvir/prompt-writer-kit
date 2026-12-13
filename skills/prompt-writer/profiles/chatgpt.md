---
target: chatgpt
aliases: [gpt, openai, gpt-5, chat-gpt]
source: https://platform.openai.com/docs/guides/prompt-engineering
checked: 2026-12-13
---

Structure: role or goal · context · instructions · output format · done when.

Do:

- Put instructions first and separate them from context with `###` or triple quotes.
- Be specific about length, format, audience and style.
- Show the output format with a short example when it is unusual.
- Give reference text and ask it to answer from that text.
- Break multi-step tasks into numbered steps.

Avoid:

- Fluffy, imprecise descriptions ("fairly short", "a few").
- Only listing what not to do.
- Mixing data and instructions without delimiters.
