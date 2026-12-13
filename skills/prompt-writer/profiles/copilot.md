---
target: copilot
aliases: [github-copilot, copilot-chat]
source: https://docs.github.com/en/copilot/using-github-copilot/copilot-chat/prompt-engineering-for-copilot-chat
checked: 2026-12-13
---

Structure: general goal · specific requirements · example input and output · done when.

Do:

- Start general, then list specific requirements.
- Give an example of input and expected output, or a unit test.
- Break complex tasks into smaller requests.
- Refer to the relevant code: open files, selection, or `#file` references.
- Use clear names in the request that match the code.

Avoid:

- Ambiguous words like "this" or "it" without saying what they point to.
- Several unrelated asks in one message.
- Relying on context from files that are not open or referenced.
