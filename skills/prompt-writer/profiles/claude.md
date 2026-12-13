---
target: claude
aliases: [claude-ai, anthropic, sonnet, opus, haiku]
source: https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview
checked: 2026-12-13
---

Structure: task first, then context, then constraints, then output format, then "Done when".

Do:

- Be explicit and specific; say why a constraint matters when it is not obvious.
- Wrap documents, data and examples in XML-style tags such as `<document>` or `<example>` and refer to them by tag name.
- Put long documents before the question.
- State the output format directly, or ask for the answer inside a named tag.
- For hard reasoning, ask it to think through the problem before answering.

Avoid:

- Vague requests like "make it better".
- Telling it only what not to do; say what to do instead.
- Stacking several unrelated tasks in one prompt.
